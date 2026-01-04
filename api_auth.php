<?php
// api_auth.php
header('Content-Type: application/json');
session_start();
include 'db_connect.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';
$data = json_decode(file_get_contents('php://input'), true);

// --- LOGIN LOGIC ---
if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = $conn->real_escape_string($data['email']);
    $password = $data['password']; 

    $sql = "SELECT user_id, username, email, role FROM Users WHERE email = '$email' AND password_hash = '$password'";
    $result = $conn->query($sql);

    if ($result->num_rows === 1) {
        $user = $result->fetch_assoc();
        $_SESSION['user_id'] = $user['user_id'];
        echo json_encode(["status" => "success", "user" => $user]);
    } else {
        echo json_encode(["status" => "error", "message" => "Invalid credentials"]);
    }
    exit;
}

// --- REGISTER LOGIC (ADD THIS BLOCK) ---
if ($action === 'register' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = $conn->real_escape_string($data['username']);
    $email = $conn->real_escape_string($data['email']);
    $password = $conn->real_escape_string($data['password']);

    // 1. Check if email already exists
    $checkQuery = "SELECT email FROM Users WHERE email = '$email'";
    if ($conn->query($checkQuery)->num_rows > 0) {
        echo json_encode(["status" => "error", "message" => "Email already registered"]);
        exit;
    }

    // 2. Insert new user (Default role is 'customer')
    $sql = "INSERT INTO Users (username, email, password_hash, role) VALUES ('$username', '$email', '$password', 'customer')";

    if ($conn->query($sql) === TRUE) {
        echo json_encode(["status" => "success", "message" => "Account created successfully"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Error: " . $conn->error]);
    }
    exit;
}

echo json_encode(["status" => "error", "message" => "Invalid Request"]);
?>