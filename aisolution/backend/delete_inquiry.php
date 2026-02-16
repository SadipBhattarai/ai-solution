<?php
include "db.php";

$id = $_POST['id'] ?? 0;

if ($id > 0) {
    $sql = "DELETE FROM inquiries WHERE id=$id";
    if ($conn->query($sql) === TRUE) {
        echo "success";
    } else {
        echo "error: " . $conn->error;
    }
} else {
    echo "error: Invalid ID";
}

$conn->close();
?>
