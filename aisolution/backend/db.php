<?php
// Database connection settings
$host = "localhost";   // MySQL server (XAMPP default)
$user = "root";        // MySQL username (default in XAMPP)
$pass = "";            // MySQL password (default is empty in XAMPP)
$db   = "aisolution";  // Database name

// Create connection
$conn = new mysqli($host, $user, $pass, $db);

// Check connection
if ($conn->connect_error) {
    die("❌ Connection failed: " . $conn->connect_error);
}
// If no error → connection successful
?>
