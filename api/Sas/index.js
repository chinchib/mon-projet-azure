const { BlobServiceClient, BlobSASPermissions } = require('@azure/storage-blob');

// GET /api/sas?filename=nom.ext : lien de lecture valable 1 heure
module.exports = async function (context, req) {
  try {
    const nom = req.query.filename;
    const service = BlobServiceClient.fromConnectionString(process.env.STORAGE_CONNECTION_STRING);
    const blob = service.getContainerClient(process.env.BLOB_CONTAINER_NAME || 'uploads').getBlockBlobClient(nom || '');
    if (!nom || !(await blob.exists())) {
      context.res = { status: 404, body: { erreur: 'Fichier introuvable' } };
      return;
    }
    const url = await blob.generateSasUrl({
      permissions: BlobSASPermissions.parse('r'),
      expiresOn: new Date(Date.now() + 3600 * 1000)
    });
    // Depuis Docker, on remet une adresse utilisable par le navigateur
    context.res = { status: 200, body: { url: url.replace('host.docker.internal', '127.0.0.1').replace('//azurite:', '//127.0.0.1:') } };
  } catch (err) {
    context.res = { status: 500, body: { erreur: err.message } };
  }
};
