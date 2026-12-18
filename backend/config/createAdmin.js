require('dotenv').config();
const readline = require('readline');
const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const adminModel = require('../models/adminModel');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 12;

function promptText(rl, question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer));
  });
}

function promptPassword(question) {
  return new Promise((resolve) => {
    if (!process.stdin.isTTY) {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      rl.question(question, (answer) => {
        rl.close();
        resolve(answer);
      });
      return;
    }

    process.stdout.write(question);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');

    let password = '';
    function onData(char) {
      if (char === '\r' || char === '\n' || char === '\u0004') {
        process.stdin.setRawMode(false);
        process.stdin.pause();
        process.stdin.removeListener('data', onData);
        process.stdout.write('\n');
        resolve(password);
      } else if (char === '\u0003') {
        process.stdin.setRawMode(false);
        process.stdout.write('\nCancelled.\n');
        process.exit(1);
      } else if (char === '\u007f' || char === '\b') {
        if (password.length > 0) {
          password = password.slice(0, -1);
          process.stdout.write('\b \b');
        }
      } else {
        password += char;
        process.stdout.write('*');
      }
    }

    process.stdin.on('data', onData);
  });
}

async function run() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  try {
    const rawName = await promptText(rl, 'Admin Name: ');
    const rawEmail = await promptText(rl, 'Admin Email: ');
    rl.close();

    const name = rawName.trim();
    const email = rawEmail.trim().toLowerCase();

    if (!name || name.length > 100) {
      throw new Error('Admin name is required and must not exceed 100 characters.');
    }
    if (!email || email.length > 150 || !EMAIL_REGEX.test(email)) {
      throw new Error('Please enter a valid admin email (max 150 characters).');
    }

    const existing = await adminModel.findAdminByEmail(email);
    if (existing) {
      throw new Error(`An admin with email "${email}" already exists.`);
    }

    const password = await promptPassword('Admin Password (min 8 chars): ');
    if (!password || password.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    const confirmPassword = await promptPassword('Confirm Password: ');
    if (password !== confirmPassword) {
      throw new Error('Passwords do not match.');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const created = await adminModel.createAdmin({ name, email, passwordHash });

    console.log(
      `Admin created successfully: id=${created.id}, name="${created.name}", email="${created.email}"`
    );
  } finally {
    rl.close();
    await pool.end();
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Failed to create admin:', err.message);
    process.exit(1);
  });
