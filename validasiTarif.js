module.exports = (req, res, next) => {
  const { jenis_kendaraan, tarif_kendaraan } = req.body || {};

  if (
    !jenis_kendaraan ||
    String(jenis_kendaraan).trim() === '' ||
    tarif_kendaraan === undefined ||
    tarif_kendaraan === ''
  ) {
    return res.status(400).json({
      message: 'jenis_kendaraan dan tarif_kendaraan wajib diisi'
    });
  }

  next();
};