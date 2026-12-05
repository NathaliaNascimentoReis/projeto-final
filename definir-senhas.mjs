const API = 'https://projeto-final-6ljt.onrender.com';
const headers = { 'Content-Type': 'application/json', 'x-api-key': 'chave' };
const SENHA = 'Senha123'; // senha de teste, igual para todos

for (let id = 1; id <= 8; id++) {
    const r = await fetch(`${API}/alunos/${id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ senha: SENHA })
    });
    const corpo = await r.json();
    console.log(id, r.status, corpo.message ?? corpo.error);
}