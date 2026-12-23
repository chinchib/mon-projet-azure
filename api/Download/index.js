const { BlobServiceClient } = require('@azure/storage-blob');

// GET /api/download?filename=nom.ext : renvoie le fichier demandé
module.exports = async function (context, req) {
  try {
    const nom = req.query.filename;
    if (!nom) {
      context.res = { status: 400, body: { erreur: 'Paramètre filename manquant' } };
      return;
    }

    const service = BlobServiceClient.fromConnectionString(process.env.STORAGE_CONNECTION_STRING);
    const container = service.getContainerClient(process.env.BLOB_CONTAINER_NAME || 'uploads');
    const blob = container.getBlockBlobClient(nom);

    const infos = await blob.getProperties();
    const contenu = await blob.downloadToBuffer();

    context.res = {
      status: 200,
      isRaw: true,
      headers: {
        'Content-Type': infos.contentType,
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(nom)}`
      },
      body: contenu
    };
  } catch (err) {
    context.log.error(err.message);
    const absent = err.statusCode === 404;
    context.res = {
      status: absent ? 404 : 500,
      body: { erreur: absent ? 'Fichier introuvable' : err.message }
    };
  }
};
