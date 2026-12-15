<?php
$host = "localhost";
$user = "root";
$password = "";
$database = "algopro";

$conn = mysqli_connect($host, $user, $password, $database);

if (!$conn) {
    die("Koneksi gabisa: " . mysqli_connect_error());
}
?>
