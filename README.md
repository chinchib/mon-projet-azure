# Mini stockage cloud (Azure en local)

Application de stockage de fichiers inspirée de Google Drive : envoyer, lister, télécharger, supprimer et partager des fichiers. Tout fonctionne en local avec Azurite, sans compte Azure.

## Prérequis

- Docker Desktop
- Pour le mode sans Docker : Node.js 22, Azure Functions Core Tools v4 et Azurite

## Lancement rapide (Docker)

```bash
docker compose up -d --build
```

Attendre environ 30 secondes, puis ouvrir http://localhost:7071/api/web

Arrêt : `docker compose down`

## Lancement sans Docker

Terminal 1 :

```bash
azurite --skipApiVersionCheck --location ~/azurite-data
```

Terminal 2 :

```bash
cd api
npm install
func start
```

`api/local.settings.json` contient `UseDevelopmentStorage=true` (Azurite local) et le nom du conteneur dans `BLOB_CONTAINER_NAME`.

## API

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/api/upload?filename=nom` | Envoyer un fichier |
| GET | `/api/list` | Lister les fichiers |
| GET | `/api/download?filename=nom` | Télécharger un fichier |
| DELETE | `/api/delete?filename=nom` | Supprimer un fichier |
| GET | `/api/sas?filename=nom` | Lien en lecture seule, valable 1 heure |
| GET | `/api/web` | Interface web |

Exemple :

```bash
curl -X POST "http://localhost:7071/api/upload?filename=test.txt" -H "Content-Type: text/plain" --data "Bonjour"
```

## Structure

```
api/          Azure Functions (un dossier par fonction)
frontend/     Interface web (index.html)
screenshots/  Captures d'écran des tests
Dockerfile
docker-compose.yml
```

## Limites

Pas d'authentification ni de limite de taille. Un envoi avec un nom déjà utilisé remplace l'ancien fichier. Les liens de partage en `127.0.0.1` ne fonctionnent que sur la même machine.
