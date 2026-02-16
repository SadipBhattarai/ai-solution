<?php
include "db.php";

// Fetch all inquiries
$result = $conn->query("SELECT * FROM inquiries ORDER BY created_at DESC");

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

echo json_encode($data);

$conn->close();
?>
