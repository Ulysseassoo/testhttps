const express = require('express');
const bodyParser = require('body-parser');
const { MongoClient } = require('mongodb');
const Joi = require('joi');

const url = process.env.MONGO_URL || 'mongodb://localhost:27017';
const client = new MongoClient(url);

const app = express();
app.use(bodyParser.json());

const loginSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  password: Joi.string().min(6).required()
});

async function main(){
  await client.connect();
  console.log('Connecté à MongoDB (VERSION SÉCURISÉE)');
  
  const db = client.db('testdb');
  const users = db.collection('users');

  await users.deleteMany({});
  await users.insertMany([
    { username: 'admin', password: 'secret123' },
    { username: 'user1', password: 'password1' },
    { username: 'user2', password: 'mypassword' }
  ]);
  console.log('Utilisateurs de test créés');

  app.post('/login', async (req, res) => {
    try {
      console.log('Tentative de login avec:', JSON.stringify(req.body, null, 2));
      
      const { error, value } = loginSchema.validate(req.body);
      if (error) {
        console.log('Validation échouée:', error.details[0].message);
        return res.status(400).send('Données invalides: ' + error.details[0].message);
      }

      const { username, password } = value;
      
      const user = await users.findOne({ username: username });
      console.log('Utilisateur trouvé:', user ? 'OUI' : 'NON');
      
      if (!user || user.password !== password) {
        return res.status(401).send('Identifiants invalides');
      }
      
      res.send('Login successful! Bienvenue ' + user.username);
    } catch (e) { 
      console.error('Erreur:', e);
      res.status(500).send('Erreur serveur'); 
    }
  });

  app.get('/users', async (req, res) => {
    try {
      const allUsers = await users.find({}).toArray();
      res.json(allUsers);
    } catch (e) {
      res.status(500).send('Erreur');
    }
  });

  app.get('/', (req, res) => {
    res.send(`
      <h1>Démonstration d'injection NoSQL</h1>
      <h2>Application SÉCURISÉE</h2>
      <pre>
curl -X POST http://localhost:3000/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":{"$ne":null},"password":{"$ne":null}}'
      </pre>
      
      <h3>Login normal:</h3>
      <pre>
curl -X POST http://localhost:3000/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"secret123"}'
      </pre>
      
      <p><a href="/users">Voir tous les utilisateurs</a></p>
    `);
  });

  app.listen(3000, '0.0.0.0', ()=> {
    console.log('Serveur SÉCURISÉ en écoute sur le port 3000');
  });
}

main().catch(console.error);
