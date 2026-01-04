<?php
// db_connect.php
$servername = "localhost";
$username = "root";      // Default XAMPP username
$password = "";          // Default XAMPP password (leave empty)
$dbname = "PickleKingdom";

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die(json_encode(["status" => "error", "message" => "Database Connection Failed: " . $conn->connect_error]));
}

// Ensure correct character encoding
$conn->set_charset("utf8mb4");
?>