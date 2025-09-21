# Démonstration d'Injection NoSQL - MongoDB

Ce projet démontre une vulnérabilité d'injection NoSQL dans une application Node.js avec MongoDB, ainsi que sa remédiation.

## Structure du projet

```
├── docker-compose.yml          # Configuration Docker
├── Caddyfile                   # Configuration Caddy pour HTTPS
├── app/
│   ├── Dockerfile              # Image Docker pour l'app Node.js
│   ├── package.json            # Dépendances Node.js
│   ├── index.js                # Application VULNÉRABLE
│   └── index-secure.js         # Application SÉCURISÉE
├── certs/                      # Certificats SSL (mkcert)
├── test-vulnerability.ps1      # Script de test PowerShell
└── test-vulnerability.sh       # Script de test Bash
```

## Configuration requise

1. **Docker et Docker Compose**
2. **mkcert** pour les certificats SSL locaux

### Installation de mkcert

```bash
# Windows (avec Chocolatey)
choco install mkcert

# macOS
brew install mkcert

# Linux
sudo apt install libnss3-tools
wget https://github.com/FiloSottile/mkcert/releases/download/v1.4.4/mkcert-v1.4.4-linux-amd64
chmod +x mkcert-v1.4.4-linux-amd64
sudo mv mkcert-v1.4.4-linux-amd64 /usr/local/bin/mkcert
```

### Génération des certificats

```bash
# Installer l'autorité de certification locale
mkcert -install

# Générer les certificats pour localhost
mkcert -cert-file certs/localhost.pem -key-file certs/localhost-key.pem localhost
```

## Lancement de l'environnement

### 1. Version vulnérable

```bash
# Démarrer les services
docker-compose up --build

# L'application sera accessible sur:
# - HTTP: http://localhost:80 (redirige vers HTTPS)
# - HTTPS: https://localhost:443
```

### 2. Version sécurisée

Pour tester la version sécurisée, modifier le `app/Dockerfile` pour utiliser `index-secure.js`:

```dockerfile
CMD ["node", "index-secure.js"]
```

Puis redémarrer:

```bash
docker-compose up --build
```

## Tests de vulnérabilité

### Test manuel avec curl

**Injection NoSQL (doit réussir sur version vulnérable):**

```bash
curl -X POST https://localhost/login \
  -H "Content-Type: application/json" \
  -d '{"username":{"$ne":null},"password":{"$ne":null}}' \
  -k
```

**Login normal:**

```bash
curl -X POST https://localhost/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"secret123"}' \
  -k
```