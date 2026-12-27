const fs = require('fs');
const mongoose = require('mongoose');
const { createClient } = require('@supabase/supabase-js');
const fetch = require('node-fetch');
const { resolveDataFile } = require('../utils/runtimePaths');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_KEY ||
  process.env.SUPABASE_KEY;

let client = null;

// 1. Try Live Supabase Client if credentials are provided
if (supabaseUrl && supabaseKey && supabaseUrl.startsWith('http')) {
  try {
    client = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        fetch: fetch,
      },
    });
    console.log('[Supabase] Initialized with remote Supabase cloud credentials.');
  } catch (err) {
    console.warn('[Supabase] Remote connection init failed, activating MERN persistence:', err.message);
    client = null;
  }
}

// 2. MongoDB-Backed MERN Persistence (with local JSON fallback when MongoDB is disconnected)
//    Critical for Vercel Serverless so `employees` and `assessments` persist across cold starts & instances!
if (!client) {
  console.log('[Supabase] Operating in MERN MongoDB-backed persistence mode (with local JSON fallback).');

  const LOCAL_DB_PATH = resolveDataFile('local_db.json');

  function getMongoCollection(tableName) {
    try {
      if (mongoose.connection?.readyState === 1 && mongoose.connection?.db) {
        return mongoose.connection.db.collection(`omni_${tableName}`);
      }
    } catch {
      // Fallback to local JSON
    }
    return null;
  }

  function stripMongoInternalId(doc) {
    if (!doc || typeof doc !== 'object') return doc;
    const copy = { ...doc };
    delete copy._id;
    return copy;
  }

  function readData() {
    try {
      if (fs.existsSync(LOCAL_DB_PATH)) {
        return JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf8'));
      }
    } catch (e) {
      console.warn('Error reading local_db.json:', e.message);
    }
    return { employees: [], assessments: [] };
  }

  function writeData(data) {
    try {
      fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), 'utf8');
    } catch (e) {
      console.error('Error writing local_db.json:', e.message);
    }
  }

  class MongoBackedQueryBuilder {
    constructor(tableName) {
      this.tableName = tableName;
      this.filters = [];
      this.isSingle = false;
      this.orderCol = null;
      this.orderAsc = true;
      this.limitCount = null;
      this.pendingUpdate = null;
      this.pendingDelete = false;
    }

    select() {
      return this;
    }

    eq(field, val) {
      this.filters.push({ field, val });
      return this;
    }

    order(col, options = {}) {
      this.orderCol = col;
      this.orderAsc = options?.ascending !== false;
      return this;
    }

    limit(count) {
      this.limitCount = Number(count) > 0 ? Number(count) : null;
      return this;
    }

    single() {
      this.isSingle = true;
      return this;
    }

    update(updateData) {
      this.pendingUpdate = updateData;
      return this;
    }

    delete() {
      this.pendingDelete = true;
      return this;
    }

    buildMongoFilter() {
      const query = {};
      for (const f of this.filters) {
        query[f.field] = f.val;
      }
      return query;
    }

    async executeQuery() {
      const col = getMongoCollection(this.tableName);

      if (col) {
        try {
          const mongoFilter = this.buildMongoFilter();

          if (this.pendingDelete) {
            await col.deleteMany(mongoFilter);
            return { data: [], error: null };
          }

          if (this.pendingUpdate) {
            const cleanUpdate = stripMongoInternalId(this.pendingUpdate);
            await col.updateMany(mongoFilter, {
              $set: { ...cleanUpdate, updated_at: new Date().toISOString() },
            });
            const updatedDocs = await col.find(mongoFilter).toArray();
            const cleanDocs = updatedDocs.map(stripMongoInternalId);
            return {
              data: this.isSingle ? cleanDocs[0] || null : cleanDocs,
              error: null,
            };
          }

          let cursor = col.find(mongoFilter);
          if (this.orderCol) {
            cursor = cursor.sort({ [this.orderCol]: this.orderAsc ? 1 : -1 });
          }
          if (this.limitCount !== null) {
            cursor = cursor.limit(this.limitCount);
          }
          const docs = (await cursor.toArray()).map(stripMongoInternalId);
          return {
            data: this.isSingle ? docs[0] || null : docs,
            error: null,
          };
        } catch (mongoErr) {
          console.warn(
            `[Supabase/Mongo:${this.tableName}] Query error, falling back to JSON:`,
            mongoErr.message
          );
        }
      }

      // Offline Local JSON Fallback
      const db = readData();
      if (!db[this.tableName]) db[this.tableName] = [];

      if (this.pendingDelete) {
        db[this.tableName] = db[this.tableName].filter((row) => {
          for (const f of this.filters) {
            if (String(row[f.field]) !== String(f.val)) return true;
          }
          return false;
        });
        writeData(db);
        return { data: [], error: null };
      }

      if (this.pendingUpdate) {
        const updatedRows = [];
        db[this.tableName] = db[this.tableName].map((row) => {
          let match = true;
          for (const f of this.filters) {
            if (String(row[f.field]) !== String(f.val)) match = false;
          }
          if (match) {
            const merged = { ...row, ...this.pendingUpdate };
            updatedRows.push(merged);
            return merged;
          }
          return row;
        });
        writeData(db);
        return {
          data: this.isSingle ? updatedRows[0] || null : updatedRows,
          error: null,
        };
      }

      let rows = [...(db[this.tableName] || [])];
      for (const f of this.filters) {
        rows = rows.filter((r) => String(r[f.field]) === String(f.val));
      }
      if (this.orderCol) {
        rows.sort((a, b) => {
          if (a[this.orderCol] < b[this.orderCol]) return this.orderAsc ? -1 : 1;
          if (a[this.orderCol] > b[this.orderCol]) return this.orderAsc ? 1 : -1;
          return 0;
        });
      }
      if (this.limitCount !== null) {
        rows = rows.slice(0, this.limitCount);
      }
      return {
        data: this.isSingle ? rows[0] || null : rows,
        error: null,
      };
    }

    then(resolve, reject) {
      return this.executeQuery().then(resolve, reject);
    }

    catch(onRejected) {
      return this.executeQuery().catch(onRejected);
    }

    finally(onFinally) {
      return this.executeQuery().finally(onFinally);
    }

    async upsert(records, options = {}) {
      const list = Array.isArray(records) ? records : [records];
      const conflictKey = options?.onConflict || 'id';
      const saved = [];
      const col = getMongoCollection(this.tableName);

      if (col) {
        try {
          for (const rec of list) {
            const enriched = stripMongoInternalId({
              id: rec.id || `rec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
              ...rec,
              updated_at: new Date().toISOString(),
            });
            await col.updateOne(
              { [conflictKey]: enriched[conflictKey] },
              { $set: enriched, $setOnInsert: { created_at: new Date().toISOString() } },
              { upsert: true }
            );
            const doc = await col.findOne({ [conflictKey]: enriched[conflictKey] });
            saved.push(stripMongoInternalId(doc || enriched));
          }
          return {
            data: Array.isArray(records) ? saved : saved[0],
            error: null,
            select: () => ({
              single: async () => ({ data: saved[0] || null, error: null }),
              then: (resolve) => resolve({ data: saved, error: null }),
            }),
          };
        } catch (mongoErr) {
          console.warn(
            `[Supabase/Mongo:${this.tableName}] Upsert error, falling back to JSON:`,
            mongoErr.message
          );
        }
      }

      const db = readData();
      if (!db[this.tableName]) db[this.tableName] = [];
      for (const rec of list) {
        const enriched = {
          id: rec.id || `rec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          ...rec,
        };
        const idx = db[this.tableName].findIndex((r) => r[conflictKey] === enriched[conflictKey]);
        if (idx >= 0) {
          db[this.tableName][idx] = { ...db[this.tableName][idx], ...enriched };
          saved.push(db[this.tableName][idx]);
        } else {
          db[this.tableName].push(enriched);
          saved.push(enriched);
        }
      }
      writeData(db);
      return {
        data: Array.isArray(records) ? saved : saved[0],
        error: null,
        select: () => ({
          single: async () => ({ data: saved[0] || null, error: null }),
          then: (resolve) => resolve({ data: saved, error: null }),
        }),
      };
    }

    insert(records) {
      const list = Array.isArray(records) ? records : [records];
      const enrichedList = list.map((rec) =>
        stripMongoInternalId({
          id: rec.id || `assess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          created_at: rec.created_at || new Date().toISOString(),
          ...rec,
        })
      );

      const persistPromise = (async () => {
        const col = getMongoCollection(this.tableName);
        if (col) {
          try {
            await col.insertMany(enrichedList.map((item) => ({ ...item })));
            return {
              data: Array.isArray(records) ? enrichedList : enrichedList[0],
              list: enrichedList,
              error: null,
            };
          } catch (mongoErr) {
            console.warn(
              `[Supabase/Mongo:${this.tableName}] Insert error, falling back to JSON:`,
              mongoErr.message
            );
          }
        }

        const db = readData();
        if (!db[this.tableName]) db[this.tableName] = [];
        for (const item of enrichedList) {
          db[this.tableName].push(item);
        }
        writeData(db);
        return {
          data: Array.isArray(records) ? enrichedList : enrichedList[0],
          list: enrichedList,
          error: null,
        };
      })();

      return {
        select: () => ({
          single: async () => {
            const res = await persistPromise;
            return { data: res.list[0] || null, error: res.error };
          },
          then: (resolve, reject) =>
            persistPromise.then((res) => resolve({ data: res.list, error: res.error }), reject),
        }),
        then: (resolve, reject) =>
          persistPromise.then((res) => resolve({ data: res.data, error: res.error }), reject),
      };
    }
  }

  client = {
    from: (tableName) => new MongoBackedQueryBuilder(tableName),
  };
}

module.exports = client;
