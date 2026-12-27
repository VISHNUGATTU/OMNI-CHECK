const mongoose = require('mongoose');
const fs = require('fs');
const { resolveDataFile } = require('../utils/runtimePaths');

const LOCAL_DB_PATH = resolveDataFile('omni_db.json');

// Initial structure for local fallback
const defaultLocalDb = {
  investigations: [],
  jobs: [],
  campaigns: [],
  candidates: [],
  candidateInvites: [],
  activityLogs: [],
  documents: [],
  complianceUsages: []
};

function readLocalDb() {
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      return JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf8'));
    }
  } catch (err) {
    console.warn('[DB] Failed reading omni_db.json, initializing fresh store:', err.message);
  }
  return { ...defaultLocalDb };
}

function writeLocalDb(data) {
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('[DB] Failed writing to omni_db.json:', err.message);
  }
}

function normalizeDoc(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  if (obj._id !== undefined && obj._id !== null) {
    const strId = String(obj._id);
    obj._id = strId;
    obj.id = strId;
  }
  return obj;
}

function isValidObjectId(val) {
  if (!val) return false;
  const s = String(val);
  if (!/^[a-fA-F0-9]{24}$/.test(s)) return false;
  try {
    return mongoose.Types.ObjectId.isValid(s);
  } catch {
    return false;
  }
}

let isMongoConnected = false;
let connectPromise = null;

function isMongoReady() {
  return isMongoConnected && mongoose.connection.readyState === 1;
}

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    isMongoConnected = true;
    return true;
  }

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    if (!connectPromise) {
      console.log('[DB] No MONGODB_URI provided. Running in resilient Local JSON Storage mode.');
    }
    return false;
  }

  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = mongoose
    .connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    })
    .then(() => {
      isMongoConnected = true;
      console.log('[DB] MongoDB Connected successfully.');
      return true;
    })
    .catch((err) => {
      console.warn(`[DB] MongoDB connection failed (${err.message}). Falling back to Local JSON Storage.`);
      isMongoConnected = false;
      connectPromise = null;
      return false;
    });

  return connectPromise;
}

// Resilient collection wrapper that uses native MongoDB ObjectIds when connected, or Local JSON when offline
class ResilientCollection {
  constructor(collectionName, mongooseModel) {
    this.name = collectionName;
    this.model = mongooseModel;
  }

  async find(filter = {}) {
    if (isMongoReady() && this.model) {
      try {
        const docs = await this.model.find(filter).lean();
        return (docs || []).map(normalizeDoc);
      } catch (e) {
        console.warn(`[DB] Mongo find error for ${this.name}: ${e.message}`);
      }
    }
    const db = readLocalDb();
    const list = db[this.name] || [];
    return list.filter(item => {
      for (const [key, val] of Object.entries(filter)) {
        if (item[key] !== val) return false;
      }
      return true;
    });
  }

  async findById(id) {
    if (isMongoReady() && this.model) {
      try {
        if (!isValidObjectId(id)) return null;
        const doc = await this.model.findById(id).lean();
        return normalizeDoc(doc);
      } catch (e) {
        console.warn(`[DB] Mongo findById error for ${this.name}: ${e.message}`);
      }
    }
    const db = readLocalDb();
    const list = db[this.name] || [];
    return list.find(item => item._id === id || item.id === id) || null;
  }

  async create(data) {
    if (isMongoReady() && this.model) {
      try {
        const mongoPayload = { ...data };
        // Never force non-ObjectId string _id into Mongoose ObjectId schemas
        if (mongoPayload._id && !isValidObjectId(mongoPayload._id)) {
          delete mongoPayload._id;
        }
        delete mongoPayload.id;
        const doc = await this.model.create(mongoPayload);
        return normalizeDoc(doc);
      } catch (e) {
        console.error(`[DB] Mongo create error for ${this.name}: ${e.message}`);
        throw e;
      }
    }

    const generatedId = data._id || data.id || `doc_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const record = {
      _id: generatedId,
      id: generatedId,
      ...data,
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const db = readLocalDb();
    if (!db[this.name]) db[this.name] = [];
    db[this.name].unshift(record);
    writeLocalDb(db);
    return record;
  }

  async findByIdAndUpdate(id, updateData) {
    if (isMongoReady() && this.model) {
      try {
        if (!isValidObjectId(id)) return null;
        const cleanUpdate = { ...updateData, updatedAt: new Date() };
        delete cleanUpdate._id;
        delete cleanUpdate.id;
        const doc = await this.model
          .findByIdAndUpdate(id, { $set: cleanUpdate }, { returnDocument: 'after' })
          .lean();
        return normalizeDoc(doc);
      } catch (e) {
        console.warn(`[DB] Mongo update error for ${this.name}: ${e.message}`);
      }
    }

    const db = readLocalDb();
    const list = db[this.name] || [];
    const index = list.findIndex(item => item._id === id || item.id === id);
    if (index === -1) return null;

    list[index] = {
      ...list[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    db[this.name] = list;
    writeLocalDb(db);
    return list[index];
  }

  // Atomic MongoDB update ($inc, $push, $set) with safe local JSON fallback for high-concurrency multi-user mutations
  async atomicUpdate(id, mongoOps = {}, localMutator = null) {
    if (isMongoReady() && this.model) {
      try {
        if (!isValidObjectId(id)) return null;
        const ops = { ...mongoOps };
        ops.$set = { ...(ops.$set || {}), updatedAt: new Date() };
        const doc = await this.model
          .findByIdAndUpdate(id, ops, { returnDocument: 'after' })
          .lean();
        return normalizeDoc(doc);
      } catch (e) {
        console.warn(`[DB] Mongo atomicUpdate error for ${this.name}: ${e.message}`);
      }
    }

    const db = readLocalDb();
    const list = db[this.name] || [];
    const index = list.findIndex(item => item._id === id || item.id === id);
    if (index === -1) return null;

    const current = { ...list[index] };
    if (typeof localMutator === 'function') {
      localMutator(current);
    } else {
      if (mongoOps.$set) Object.assign(current, mongoOps.$set);
      if (mongoOps.$inc) {
        for (const [k, delta] of Object.entries(mongoOps.$inc)) {
          current[k] = Number(current[k] || 0) + Number(delta || 0);
        }
      }
      if (mongoOps.$push) {
        for (const [k, val] of Object.entries(mongoOps.$push)) {
          if (!Array.isArray(current[k])) current[k] = [];
          current[k].push(val);
        }
      }
    }
    current.updatedAt = new Date().toISOString();
    list[index] = current;
    db[this.name] = list;
    writeLocalDb(db);
    return current;
  }

  // Conditional atomic findOneAndUpdate (used for race-free quota reservation under concurrent tabs/requests)
  async findOneAndUpdateAtomic(filter = {}, mongoOps = {}, localPredicate = null, localMutator = null) {
    if (isMongoReady() && this.model) {
      try {
        const ops = { ...mongoOps };
        ops.$set = { ...(ops.$set || {}), updatedAt: new Date() };
        const doc = await this.model
          .findOneAndUpdate(filter, ops, { returnDocument: 'after' })
          .lean();
        return normalizeDoc(doc);
      } catch (e) {
        console.warn(`[DB] Mongo findOneAndUpdateAtomic error for ${this.name}: ${e.message}`);
      }
    }

    const db = readLocalDb();
    const list = db[this.name] || [];
    const index = list.findIndex((item) => {
      if (typeof localPredicate === 'function') return localPredicate(item);
      for (const [k, v] of Object.entries(filter)) {
        if (k.startsWith('$')) continue;
        if (item[k] !== v) return false;
      }
      return true;
    });
    if (index === -1) return null;

    const current = { ...list[index] };
    if (typeof localMutator === 'function') {
      localMutator(current);
    } else {
      if (mongoOps.$set) Object.assign(current, mongoOps.$set);
      if (mongoOps.$inc) {
        for (const [k, delta] of Object.entries(mongoOps.$inc)) {
          current[k] = Number(current[k] || 0) + Number(delta || 0);
        }
      }
    }
    current.updatedAt = new Date().toISOString();
    list[index] = current;
    db[this.name] = list;
    writeLocalDb(db);
    return current;
  }

  async deleteOne(filter) {
    if (isMongoReady() && this.model) {
      try {
        await this.model.deleteOne(filter);
        return { acknowledged: true };
      } catch (e) {
        console.warn(`[DB] Mongo delete error for ${this.name}: ${e.message}`);
      }
    }
    const db = readLocalDb();
    const list = db[this.name] || [];
    db[this.name] = list.filter(item => {
      for (const [key, val] of Object.entries(filter)) {
        if (item[key] === val) return false;
      }
      return true;
    });
    writeLocalDb(db);
    return { acknowledged: true };
  }
}

module.exports = {
  connectDB,
  ResilientCollection,
  isMongoConnected: () => isMongoReady(),
  readLocalDb,
  writeLocalDb
};
