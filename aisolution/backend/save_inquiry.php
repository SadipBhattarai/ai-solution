<?php
include "db.php"; // include database connection

// Get form values (from POST request)
$name      = $_POST['name'] ?? '';
$email     = $_POST['email'] ?? '';
$phone     = $_POST['phone'] ?? '';
$company   = $_POST['company'] ?? '';
$country   = $_POST['country'] ?? '';
$jobTitle  = $_POST['jobTitle'] ?? '';
$jobDetails= $_POST['jobDetails'] ?? '';

// Validate (basic check)
if (empty($name) || empty($email) || empty($phone) || empty($company) || empty($country) || empty($jobTitle) || empty($jobDetails)) {
    echo "error: All fields are required!";
    exit;
}

// Insert into database
$sql = "INSERT INTO inquiries (name, email, phone, company, country, job_title, job_details) 
        VALUES ('$name', '$email', '$phone', '$company', '$country', '$jobTitle', '$jobDetails')";

if ($conn->query($sql) === TRUE) {
    echo "success";
} else {
    echo "error: " . $conn->error;
}

$conn->close();
?>
