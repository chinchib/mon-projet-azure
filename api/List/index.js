const { BlobServiceClient } = require('@azure/storage-blob');

// GET /api/list : renvoie la liste des fichiers stockés
module.exports = async function (context, req) {
  try {
    const service = BlobServiceClient.fromConnectionString(process.env.STORAGE_CONNECTION_STRING);
    const container = service.getContainerClient(process.env.BLOB_CONTAINER_NAME || 'uploads');

    // Crée le conteneur (le "dossier") s'il n'existe pas encore
    await container.createIfNotExists();

    // Parcourt les fichiers un par un
    const fichiers = [];
    for await (const blob of container.listBlobsFlat()) {
      fichiers.push({ nom: blob.name, taille: blob.properties.contentLength });
    }

    context.res = { status: 200, body: { fichiers, total: fichiers.length } };
  } catch (err) {
    context.log.error(err.message);
    context.res = { status: 500, body: { erreur: err.message } };
  }
};
