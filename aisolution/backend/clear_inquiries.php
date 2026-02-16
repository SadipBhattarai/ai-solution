<?php
include "db.php";

$sql = "TRUNCATE TABLE inquiries"; // deletes all data
if ($conn->query($sql) === TRUE) {
    echo "success";
} else {
    echo "error: " . $conn->error;
}

$conn->close();
?>
