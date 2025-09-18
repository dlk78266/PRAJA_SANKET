const form = document.getElementById('complaint-form');
const getLocationBtn = document.getElementById('get-location');
const manualBtn = document.getElementById('pick-manual');
const coordsFields = document.getElementById('coords-fields');
const manualLocation = document.getElementById('manual-location');
const locationName = document.getElementById('location-name');
const photoInput = document.getElementById('photo');
const photoPreview = document.getElementById('photo-preview');

getLocationBtn.addEventListener('click', () => {
  coordsFields.style.display = 'flex';
  manualLocation.style.display = 'none';
  locationName.value = '';

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        document.getElementById('latitude').value = pos.coords.latitude.toFixed(6);
        document.getElementById('longitude').value = pos.coords.longitude.toFixed(6);
      },
      () => alert('Unable to retrieve location. Enter manually.')
    );
  } else {
    alert('Geolocation not supported.');
  }
});

manualBtn.addEventListener('click', () => {
  coordsFields.style.display = 'none';
  manualLocation.style.display = 'block';
  document.getElementById('latitude').value = '';
  document.getElementById('longitude').value = '';
});

photoInput.addEventListener('change', () => {
  const file = photoInput.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      photoPreview.src = e.target.result;
      photoPreview.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  } else {
    photoPreview.src = '';
    photoPreview.classList.add('hidden');
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const subject = document.getElementById('subject').value;
  const category = document.getElementById('category').value;
  const description = document.getElementById('description').value;
  const lat = document.getElementById('latitude').value;
  const lon = document.getElementById('longitude').value;
  const locName = document.getElementById('location-name').value;
  const reporter = document.getElementById('reporter-name').value || 'Anonymous';
  const data = { subject, category, description, latitude: lat, longitude: lon, locationName: locName, reporter };

  if (photoInput.files[0]) {
    const reader = new FileReader();
    reader.readAsDataURL(photoInput.files[0]);
    reader.onload = async () => {
      data.photoURL = reader.result;
      await sendComplaint(data);
      resetForm();
    };
  } else {
    data.photoURL = '';
    await sendComplaint(data);
    resetForm();
  }
});

async function sendComplaint(data) {
  try {
    const res = await fetch('http://localhost:5000/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    alert(result.success ? 'Complaint submitted successfully!' : 'Failed to submit.');
  } catch(err) {
    console.error(err);
    alert('Server error. Make sure backend is running.');
  }
}

function resetForm() {
  form.reset();
  coordsFields.style.display = 'flex';
  manualLocation.style.display = 'none';
  photoPreview.src = '';
  photoPreview.classList.add('hidden');
}
