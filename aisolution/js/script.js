document.getElementById("contactForm").addEventListener("submit", function(e) {
  e.preventDefault();

  // Collect values
  let inquiry = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    company: document.getElementById("company").value,
    country: document.getElementById("country").value,
    jobTitle: document.getElementById("jobTitle").value,
    jobDetails: document.getElementById("jobDetails").value,
    date: new Date().toLocaleString()
  };

  // Get existing inquiries
  let inquiries = JSON.parse(localStorage.getItem("inquiries")) || [];

  // Add new one
  inquiries.push(inquiry);

  // Save to localStorage
  localStorage.setItem("inquiries", JSON.stringify(inquiries));

  // Success message
  document.getElementById("formMessage").innerHTML =
    `<div class="alert alert-success">✅ Inquiry submitted successfully!</div>`;

  // Reset form
  document.getElementById("contactForm").reset();
});

// Admin Login
function login() {
  let formData = new FormData();
  formData.append("username", document.getElementById("adminUsername").value);
  formData.append("password", document.getElementById("adminPassword").value);

  fetch("backend/login.php", {
    method: "POST",
    body: formData
  })
  .then(res => res.text())
  .then(data => {
    if (data.includes("success")) {
      document.getElementById("loginBox").style.display = "none";
      document.getElementById("adminPanel").style.display = "block";
      loadInquiries();
    } else {
      document.getElementById("loginMessage").innerHTML =
        `<div class="alert alert-danger">❌ ${data}</div>`;
    }
  });
}


// Load inquiries
function loadInquiries() {
  let inquiries = JSON.parse(localStorage.getItem("inquiries")) || [];
  let table = document.getElementById("inquiryTable");
  table.innerHTML = "";

  inquiries.forEach(inquiry => {
    let row = `<tr>
      <td>${inquiry.name}</td>
      <td>${inquiry.email}</td>
      <td>${inquiry.phone}</td>
      <td>${inquiry.company}</td>
      <td>${inquiry.country}</td>
      <td>${inquiry.jobTitle}</td>
      <td>${inquiry.jobDetails}</td>
      <td>${inquiry.date}</td>
    </tr>`;
    table.innerHTML += row;
  });

  document.getElementById("inquiryCount").innerText = inquiries.length;
}

// Clear all data
function clearAll() {
  if (confirm("Are you sure you want to delete all inquiries?")) {
    localStorage.removeItem("inquiries");
    loadInquiries();
  }
}

// Search filter
document.getElementById("searchBox")?.addEventListener("input", function () {
  let filter = this.value.toLowerCase();
  let rows = document.querySelectorAll("#inquiryTable tr");

  rows.forEach(row => {
    let text = row.innerText.toLowerCase();
    row.style.display = text.includes(filter) ? "" : "none";
  });
});

// Toggle chatbot visibility
document.getElementById("chatbot-toggle").addEventListener("click", () => {
  document.getElementById("chatbot-box").style.display = "flex";
  document.getElementById("chatbot-toggle").style.display = "none";
});
document.getElementById("chatbot-close").addEventListener("click", () => {
  document.getElementById("chatbot-box").style.display = "none";
  document.getElementById("chatbot-toggle").style.display = "flex";
});

// Send message
document.getElementById("chatbot-send").addEventListener("click", sendMessage);
document.getElementById("chatbot-text").addEventListener("keypress", function(e) {
  if (e.key === "Enter") sendMessage();
});

function sendMessage() {
  let input = document.getElementById("chatbot-text");
  let message = input.value.trim();
  if (message === "") return;

  // Show user message
  addMessage(message, "user");
  input.value = "";

  // Bot reply
  setTimeout(() => {
    let reply = getBotReply(message.toLowerCase());
    addMessage(reply, "bot");
  }, 500);
}

function addMessage(text, sender) {
  let msgDiv = document.createElement("div");
  msgDiv.classList.add("message", sender);
  msgDiv.textContent = text;
  document.getElementById("chatbot-messages").appendChild(msgDiv);
  document.getElementById("chatbot-messages").scrollTop =
    document.getElementById("chatbot-messages").scrollHeight;
}

function getBotReply(input) {
  if (input.includes("hello") || input.includes("hi")) {
    return "Hello! 👋 I’m AI-Solution’s assistant. How can I help you?";
  } else if (input.includes("services") || input.includes("solutions")) {
    return "We provide AI assistants, predictive analytics, and workflow automation.";
  } else if (input.includes("projects")) {
    return "We’ve worked in healthcare, retail, and finance. Check out our Projects page!";
  } else if (input.includes("contact")) {
    return "You can fill the Contact form with your job requirements. 📩";
  } else if (input.includes("thanks") || input.includes("thank you")) {
    return "You're welcome! 😊";
  } else {
    return "I’m a prototype AI assistant 🤖. Please visit our Solutions or Contact page for more details.";
  }
}


// Call loadFeedback when page loads
document.addEventListener("DOMContentLoaded", loadFeedback);

// Submit feedback form
document.getElementById("feedbackForm").addEventListener("submit", function(e) {
  e.preventDefault();

  let formData = new FormData(this);

  fetch("backend/save_feedback.php", {
    method: "POST",
    body: formData
  })
  .then(res => res.text())
  .then(data => {
    if (data.includes("success")) {
      document.getElementById("feedbackMessage").innerHTML =
        `<div class="alert alert-success">✅ Thank you for your feedback!</div>`;
      this.reset();
      loadFeedback(); // refresh list instantly
    } else {
      document.getElementById("feedbackMessage").innerHTML =
        `<div class="alert alert-danger">❌ ${data}</div>`;
    }
  });
});
