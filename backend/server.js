const fs = require('fs');
const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2');
const cors = require('cors');
const nodemailer = require('nodemailer');

// Load .env without external dependencies
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq > 0) {
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim();
      if (!(key in process.env)) process.env[key] = val;
    }
  }
}

const app = express();


app.use(cors());
app.use(bodyParser.json());

// Connexion a MySQL
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'bdtunisair',
});

db.connect((err) => {
  if (err) {
    console.error('Erreur de connexion à la base de données :', err);
  } else {
    console.log('Connecté à la base de données MySQL');
  }
});

// NODEMAILER CONFIG
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER || '',
    pass: process.env.MAIL_PASS || '',
  },
});

// Stockage temporaire des codes
const pendingCodes = {};

// Génère code 6 chiffres
function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ======================
// 🧍 ROUTES UTILISATEURS
// ======================

app.get('/users', (req, res) => {
  const req1 = 'SELECT * FROM users';
  db.query(req1, (err, resultat) => {
    if (err) {
      res.status(500).send(err);
    } else {
      res.json(resultat);
    }
  });
});

app.post('/login', (req, res) => {
  const { mail, pwd } = req.body;

  if (!mail || !pwd) {
    return res.status(400).json({ error: 'Mail et mot de passe requis' });
  }

  const sql = 'SELECT * FROM users WHERE mail = ? AND pwd = ?';
  db.query(sql, [mail, pwd], (err, results) => {
    if (err) {
      console.error('❌ DB Error:', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    if (results.length === 0) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    const user = results[0];
    res.json({
      id: user.id,
      nom: user.nom,
      prenom: user.prenom,
      mail: user.mail,
      estadmin: user.estadmin === 1 || user.estadmin === '1',
    });
  });
});
app.get('/users/:id', (req, res) => {
  const userId = req.params.id;
  const req1 = 'SELECT * FROM users WHERE id = ?';
  db.query(req1, [userId], (err, resultat) => {
    if (err) {
      res.status(500).send(err);
    } else {
      res.json(resultat[0]);
    }
  });
});
//recuperer user avec id
app.get('/users/:id/password', (req, res) => {
  const userId = req.params.id;
  const req1 = 'SELECT * FROM users WHERE id = ?';
  db.query(req1, [userId], (err, resultat) => {
    if (err) {
      res.status(500).send(err);
    } else {
      res.json(resultat[0]);
    }
  });
});
//changer mot de passe
app.patch('/users/:id/password', (req, res) => {
  const userId = req.params.id;
  const { newmdp } = req.body;

  const req1 = 'UPDATE users SET pwd = ? WHERE id = ?';
  db.query(req1, [newmdp, userId], (err, resultat) => {
    if (err) {
      res.status(500).send(err);
    } else {
      res.send({ message: 'Mot de passe mis à jour avec succès.' });
    }
  });
});
//changer admin role
app.patch('/users/:id', (req, res) => {
  const userId = req.params.id;
  const { ad } = req.body;
  const req1 = 'UPDATE `users` SET `estadmin` = ? WHERE id = ?';
  db.query(req1, [ad, userId], (err, resultat) => {
    if (err) {
      res.status(500).send(err);
    } else {
      res.send({ message: 'user mis à jour avec succès.' });
    }
  });
});

//mettre a jour profil utilisateur
app.patch('/users/:id/profile', (req, res) => {
  const userId = req.params.id;
  const { nom, prenom, dep, mail } = req.body;
  if (!nom || !prenom || !mail) {
    return res.status(400).json({ error: 'nom, prenom et mail sont requis' });
  }
  const req1 = 'UPDATE users SET nom = ?, prenom = ?, dep = ?, mail = ? WHERE id = ?';
  db.query(req1, [nom, prenom, dep || '', mail, userId], (err) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur mise à jour profil' });
    }
    res.json({ message: 'Profil mis à jour avec succès.' });
  });
});

// POST /users (signup direct - garde l'ancien)
app.post('/users', (req, res) => {
  try {
    console.log('📥 Signup request body:', req.body);

    const { nom, prenom, dep, ref, mail, pwd } = req.body;

    if (!nom || !prenom || !mail || !pwd) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const sql =
      'INSERT INTO users (nom, prenom, dep, ref, estadmin, mail, pwd) VALUES (?, ?, ?, ?, 0, ?, ?)';
    db.query(sql, [nom, prenom, dep || '', ref || '', mail, pwd], (err, result) => {
      if (err) {
        console.error('❌ DB Error:', err.code, '-', err.sqlMessage);
        return res.status(500).json({ error: err.sqlMessage });
      }
      console.log('✅ New user ID:', result.insertId);
      res
        .status(201)
        .json({ success: true, message: 'Compte créé!', userId: result.insertId });
    });
  } catch (error) {
    console.error('💥 Route crash:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ==================
// 🎫 ROUTES TICKETS
// ==================
//recuperer tous les tickets
app.get('/ticket', (req, res) => {
  const req1 = 'SELECT * FROM ticket';
  db.query(req1, (err, resultat) => {
    if (err) {
      res.status(500).send(err);
    } else {
      res.json(resultat);
    }
  });
});
//recuperer les tickets d'un utilisateur
app.get('/ticket/:id', (req, res) => {
  const userId = req.params.id;
  const req1 = 'SELECT * FROM ticket WHERE user_id = ?';
  db.query(req1, [userId], (err, resultat) => {
    if (err) {
      res.status(500).send(err);
    } else {
      res.json(resultat);
    }
  });
});
//recuperer un ticket avec id
app.get('/ticket/:id/idticket', (req, res) => {
  const ticketId = req.params.id;
  const req1 = 'SELECT * FROM ticket WHERE id = ?';
  db.query(req1, [ticketId], (err, resultat) => {
    if (err) {
      res.status(500).send(err);
    } else {
      res.json(resultat);
    }
  });
});
//changer le statut d'un ticket
app.patch('/ticket/:id/idticket', (req, res) => {
  const ticketId = req.params.id;
  const { ch } = req.body;
  const req1 = 'UPDATE `ticket` SET `statut` = ? WHERE id = ?';
  db.query(req1, [ch, ticketId], (err, resultat) => {
    if (err) {
      res.status(500).send(err);  
    } else {
      res.send({ message: 'Ticket mis à jour avec succès.' });
    }
  });
});
//supprimer un ticket
app.delete('/ticket/:id', (req, res) => {
  const id = req.params.id;
  const req1 = 'DELETE FROM ticket WHERE id = ?';
  db.query(req1, [id], (err, resultat) => {
    if (err) {
      res.status(500).send(err);
    } else {
      res.json(resultat);
    }
  });
});
//ajouter un ticket
app.post('/ticket', (req, res) => {
  const { user_id, titre, description, statut, priorite, date_creation } = req.body;

  const reqInsert = `
    INSERT INTO ticket (user_id, titre, description, statut, priorite, date_creation)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    reqInsert,
    [user_id, titre, description, statut, priorite, date_creation],
    (err, resultat) => {
      if (err) {
        res.status(500).send(err);
      } else {
        res.status(201).json({ message: 'Ticket ajouté avec succès!' });
      }
    }
  );
});

// ===============
// 📧 ROUTES INSCRIPTION + VÉRIFICATION EMAIL
// ===============

// POST /signup/start
app.post('/signup/start', (req, res) => {
  console.log('📥 Signup start:', req.body);
  
  const { nom, prenom, dep, mail, pwd } = req.body;

  if (!mail || !pwd || !nom || !prenom) {
    return res.status(400).json({ error: 'Champs obligatoires manquants' });
  }

  // Vérifie si email existe déjà
  db.query('SELECT id FROM users WHERE mail = ?', [mail], (err, results) => {
    if (err) return res.status(500).json({ error: 'Erreur DB' });
    if (results.length > 0) return res.status(400).json({ error: 'Email existe déjà' });

    // Génère + stocke code 
    const code = generateCode();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10min
    pendingCodes[mail] = { 
      code, 
      expiresAt,
      nom, 
      prenom, 
      dep: dep || '', 
      pwd, 
      mail
    };

    // Envoie email
    transporter.sendMail({
      from: `"TunisAir Support" <${process.env.MAIL_USER || 'support@tunisair.local'}>`,
      to: mail,
      subject: 'Votre code de vérification TunisAir',
      text: `Bonjour,\n\nVotre code de vérification est : ${code}\n\nCe code expire dans 10 minutes.\n\nCordialement,\nTunisAir`,
    }).then(() => {
      console.log(`✅ Code ${code} envoyé à ${mail}`);
      res.json({ success: true, message: 'Code envoyé par email' });
    }).catch(err => {
      console.error('❌ Erreur email:', err);
      res.status(500).json({ error: 'Erreur envoi email' });
    });
  });
});

// POST /signup/verify 
app.post('/signup/verify', (req, res) => {
  console.log('🔍 Signup verify:', req.body);
  
  const { mail, code } = req.body;
  const entry = pendingCodes[mail];
  
  if (!entry) return res.status(400).json({ error: 'Pas de code pour cet email' });
  if (Date.now() > entry.expiresAt) {
    delete pendingCodes[mail];
    return res.status(400).json({ error: 'Code expiré' });
  }
  if (entry.code !== code) return res.status(400).json({ error: 'Code incorrect' });
  console.log('🔍 Entry Data for DB Insert:', entry); 
   db.query(
    'INSERT INTO users (nom, prenom, dep, ref, estadmin, mail, pwd) VALUES (?, ?, ?, ?, ?, ?, ?)', 
    [entry.nom, entry.prenom, entry.dep || '', '', 0, entry.mail, entry.pwd], 
    (err, result) => {
      if (err) {
        console.error('❌ DB error:', err);
        return res.status(500).json({ error: 'Erreur création compte' });
      }
      
      delete pendingCodes[mail];
      console.log(`✅ User créé: ${entry.mail} (ID: ${result.insertId})`);
      res.json({ success: true, message: 'Compte créé avec succès!' });
    }
  );
});

// LANCEMENT SERVEUR
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
