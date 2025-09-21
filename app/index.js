const express = require('express');
const bodyParser = require('body-parser');
const { MongoClient } = require('mongodb');
const url = process.env.MONGO_URL || 'mongodb://localhost:27017';
const client = new MongoClient(url);

const app = express();
app.use(bodyParser.json());

async function main(){
  await client.connect();
  console.log('Connecté à MongoDB');
  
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
      const user = await users.findOne(req.body);
      console.log('Utilisateur trouvé:', user ? 'OUI' : 'NON');
      
      if (!user) return res.status(401).send('Invalid credentials');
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
      <h2>Application VULNÉRABLE</h2>
      <p>Cette application est vulnérable aux injections NoSQL MongoDB.</p>
      
      <h3>Test de vulnérabilité:</h3>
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
    console.log('Serveur en écoute sur le port 3000');
    console.log('Application VULNÉRABLE aux injections NoSQL');
  });
}

main().catch(console.error);
