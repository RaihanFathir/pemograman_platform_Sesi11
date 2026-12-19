const idTarif = 1;
const updatedData = {
  jenis_kendaraan: 'motor',
  tarif_kendaraan: 3000
};

fetch(`http://localhost:3000/api/tarif/${idTarif}`, {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(updatedData)
})
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('Error:', error));