const { BlobServiceClient } = require('@azure/storage-blob');

// POST /api/upload?filename=nom.ext : enregistre un fichier
module.exports = async function (context, req) {
  try {
    let nom = req.query.filename;
    let contenu = req.bufferBody;
    let type = req.headers['content-type'] || 'application/octet-stream';

    // Cas d'un envoi "formulaire" (multipart/form-data)
    if (type.startsWith('multipart/form-data')) {
      const partie = req.parseFormBody().get('file');
      nom = nom || (partie && partie.fileName);
      contenu = partie && partie.value;
      type = (partie && partie.contentType) || 'application/octet-stream';
    }

    // Vérifie qu'on a bien un nom et un contenu
    if (!nom || !contenu || contenu.length === 0) {
      context.res = { status: 400, body: { erreur: 'Nom ou contenu du fichier manquant' } };
      return;
    }

    const service = BlobServiceClient.fromConnectionString(process.env.STORAGE_CONNECTION_STRING);
    const container = service.getContainerClient(process.env.BLOB_CONTAINER_NAME || 'uploads');
    await container.createIfNotExists();

    // Envoie le fichier dans Azurite
    await container.getBlockBlobClient(nom).uploadData(contenu, {
      blobHTTPHeaders: { blobContentType: type }
    });

    context.res = { status: 201, body: { message: `Fichier ${nom} uploadé avec succès` } };
  } catch (err) {
    context.log.error(err.message);
    context.res = { status: 500, body: { erreur: err.message } };
  }
};
