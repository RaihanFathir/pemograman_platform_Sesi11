const auth = require('../middleware/auth');
const express = require('express');
const router = express.Router();
const db = require('../models/db');
const validasiTarif = require('../middleware/validasiTarif');

// GET /api/tarif : tampilkan semua tarif
router.get('/', (req, res) => {
  db.query('SELECT * FROM tarif', (error, results) => {
    if (error) {
      console.error('Error fetching tarif:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    } else {
      res.json(results);
    }
  });
});

// GET /api/tarif/:id : tampilkan satu tarif
router.get('/:id', (req, res) => {
  const idTarif = req.params.id;
  db.query('SELECT * FROM tarif WHERE id_tarif = ?', [idTarif], (error, results) => {
    if (error) {
      console.error('Error fetching tarif:', error);
      res.status(500).json({ message: 'Internal Server Error' });
    } else if (results.length === 0) {
      res.status(404).json({ message: 'Tarif tidak ditemukan' });
    } else {
      res.json(results[0]);
    }
  });
});

// POST /api/tarif : tambah tarif untuk jenis kendaraan baru
router.post('/',validasiTarif, (req, res) => {
  const { jenis_kendaraan, tarif_kendaraan } = req.body || {};

  // Validasi: kedua data wajib diisi
  if (
    !jenis_kendaraan ||
    String(jenis_kendaraan).trim() === '' ||
    tarif_kendaraan === undefined ||
    tarif_kendaraan === ''
  ) {
    return res
      .status(400)
      .json({ message: 'jenis_kendaraan dan tarif_kendaraan wajib diisi' });
  }

  // Validasi: tarif harus angka lebih dari 0
  const jenis = String(jenis_kendaraan).trim().toLowerCase();
  const tarif = Number(tarif_kendaraan);
  if (!Number.isFinite(tarif) || tarif <= 0) {
    return res
      .status(400)
      .json({ message: 'tarif_kendaraan harus berupa angka lebih dari 0' });
  }

  // Cek apakah jenis kendaraan sudah punya tarif
  db.query(
    'SELECT id_tarif FROM tarif WHERE LOWER(jenis_kendaraan) = ?',
    [jenis],
    (error, results) => {
      if (error) {
        console.error('Error checking tarif:', error);
        return res.status(500).json({ message: 'Internal Server Error' });
      }
      if (results.length > 0) {
        return res
          .status(400)
          .json({ message: 'Jenis kendaraan sudah memiliki tarif' });
      }

      // Simpan tarif baru
      db.query(
        'INSERT INTO tarif (jenis_kendaraan, tarif_kendaraan) VALUES (?, ?)',
        [jenis, tarif],
        (error, results) => {
          if (error) {
            console.error('Error adding tarif:', error);
            return res.status(500).json({ message: 'Internal Server Error' });
          }
          res.status(201).json({
            message: 'Tarif berhasil ditambahkan',
            data: {
              id_tarif: results.insertId,
              jenis_kendaraan: jenis,
              tarif_kendaraan: tarif
            }
          });
        }
      );
    }
  );
});

// PUT /api/tarif/:id : ubah tarif
router.put('/:id', (req, res) => {
  const idTarif = req.params.id;
  const { jenis_kendaraan, tarif_kendaraan } = req.body || {};

  db.query(
    'UPDATE tarif SET jenis_kendaraan = ?, tarif_kendaraan = ? WHERE id_tarif = ?',
    [jenis_kendaraan, tarif_kendaraan, idTarif],
    (error, results) => {
      if (error) {
        console.error('Error updating tarif:', error);
        res.status(500).json({ message: 'Internal Server Error' });
      } else if (results.affectedRows === 0) {
        res.status(404).json({ message: 'Tarif tidak ditemukan' });
      } else {
        res.json({ message: 'Tarif berhasil diubah' });
      }
    }
  );
});

// DELETE /api/tarif/:id : hapus tarif
router.delete('/:id',auth, (req, res) => {
  const idTarif = req.params.id;

  db.query('DELETE FROM tarif WHERE id_tarif = ?', [idTarif], (error, results) => {
    if (error) {
      // Tarif masih dipakai oleh tabel kendaraan (foreign key)
      if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({
          message: 'Tarif masih dipakai oleh data kendaraan, tidak dapat dihapus'
        });
      }
      console.error('Error deleting tarif:', error);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
    if (results.affectedRows === 0) {
      return res.status(404).json({ message: 'Tarif tidak ditemukan' });
    }
    res.json({ message: 'Tarif berhasil dihapus' });
  });
});

module.exports = router;