// import { Pool } from 'pg';
// import dotenv from 'dotenv';

// dotenv.config();

// const pool = new Pool({
//   connectionString: process.env.DB_Connection_String
// });

// export default pool;

// // src/db.ts
// import { Pool } from 'pg';
// import dotenv from 'dotenv';

// dotenv.config();

// const pool = new Pool({
//   connectionString: process.env.DB_Connection_String,
// });

// pool.on('connect', () => {
//   console.log('✅ Connected to PostgreSQL');
// });

// pool.on('error', (err) => {
//   console.error('❌ PostgreSQL connection error', err);
// });

// export default pool;


// src/db.ts
import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  host: process.env.PGHOST,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE,
  port: Number(process.env.PGPORT || 5432),
});

export default pool;
export const query = (text: string, params?: any[]) => pool.query(text, params);
