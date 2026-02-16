document.getElementById('year').textContent = new Date().getFullYear();

  // Same backend behavior as before
  document.getElementById("contactForm").addEventListener("submit", function(e){
    e.preventDefault();
    const form = this;
    fetch("backend/save_inquiry.php", { method:"POST", body:new FormData(form) })
      .then(r => r.text())
      .then(t => {
        if (t.includes("success")){
          form.reset();
          document.getElementById("formMessage").innerHTML =
            '<div class="alert alert-success">✅ Inquiry submitted successfully!</div>';
        } else {
          document.getElementById("formMessage").innerHTML =
            '<div class="alert alert-danger">❌ ' + t + '</div>';
        }
      })
      .catch(() => {
        document.getElementById("formMessage").innerHTML =
          '<div class="alert alert-danger">⚠️ Error connecting to server.</div>';
      });
  });