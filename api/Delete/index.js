const { BlobServiceClient } = require('@azure/storage-blob');

// DELETE /api/delete?filename=nom.ext : supprime le fichier demandé
module.exports = async function (context, req) {
  try {
    const nom = req.query.filename;
    if (!nom) {
      context.res = { status: 400, body: { erreur: 'Paramètre filename manquant' } };
      return;
    }

    const service = BlobServiceClient.fromConnectionString(process.env.STORAGE_CONNECTION_STRING);
    const container = service.getContainerClient(process.env.BLOB_CONTAINER_NAME || 'uploads');
    const resultat = await container.getBlockBlobClient(nom).deleteIfExists();

    if (!resultat.succeeded) {
      context.res = { status: 404, body: { erreur: 'Fichier introuvable' } };
      return;
    }
    context.res = { status: 200, body: { message: `Fichier ${nom} supprimé` } };
  } catch (err) {
    context.log.error(err.message);
    context.res = { status: 500, body: { erreur: err.message } };
  }
};
