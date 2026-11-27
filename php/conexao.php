<?php

$host = "localhost";
$banco = "controle_financeiro_cartoes";
$usuario = "root";
$senha = "bry190809";

try {
    $pdo = new PDO("mysql:host=$host; dbname=$banco; charset=utf8mb4", $usuario, $senha);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $erro){
    die("Erro na conexão: " . $erro->getMessage());
};