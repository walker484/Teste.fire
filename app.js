// ========== FIREBASE ==========
const firebaseConfig = {
  apiKey: "AIzaSyDsZUHfZ7EBatnMwwR4FKgPWLjZybIm9KI",
  authDomain: "walker-midia.firebaseapp.com",
  databaseURL: "https://walker-midia-default-rtdb.firebaseio.com",
  projectId: "walker-midia",
  storageBucket: "walker-midia.firebasestorage.app",
  messagingSenderId: "223143706690",
  appId: "1:223143706690:web:3c9e81a0d21173a59caddb"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const ref = db.ref('comprovantes');

// ========== CARREGAR DADOS AO ABRIR ==========
ref.on('value', (snapshot) => {
    const dados = snapshot.val() || {};
    mostrarLista(dados);
    mostrarTotal(dados);
});

// ========== SALVAR ==========
function salvar() {
    const valorCampo = document.getElementById('valor').value;
    const descricao = document.getElementById('descricao').value;

    if (!valorCampo || !descricao) {
        alert("⚠️ Preencha valor e descrição!");
        return;
    }

    // Converter vírgula para ponto
    const valor = parseFloat(valorCampo.replace(',', '.'));

    if (isNaN(valor) || valor <= 0) {
        alert("⚠️ Digite um valor válido!");
        return;
    }

    // Salvar no Firebase
    ref.push({
        valor: valor,
        descricao: descricao,
        data: new Date().toLocaleString('pt-BR')
    });

    // Limpar e mostrar mensagem
    document.getElementById('valor').value = "";
    document.getElementById('descricao').value = "";
    
    const msg = document.getElementById('msgSucesso');
    msg.style.display = "block";
    setTimeout(() => msg.style.display = "none", 2500);
}

// ========== MOSTRAR LISTA (BUSCAR) ==========
function mostrarLista(dados) {
    const lista = document.getElementById('lista');
    lista.innerHTML = "";

    // Inverter para mostrar os mais recentes primeiro
    const itens = Object.entries(dados).reverse();

    itens.forEach(([id, item]) => {
        const div = document.createElement('div');
        div.className = "item";
        div.innerHTML = `
            <span class="valor">${formatar(item.valor)}</span> — ${item.descricao}
            <div class="data">${item.data}</div>
        `;
        lista.appendChild(div);
    });
}

// ========== SOMAR TOTAL ==========
function mostrarTotal(dados) {
    let total = 0;
    Object.values(dados).forEach(item => {
        total += parseFloat(item.valor);
    });
    document.getElementById('total').textContent = formatar(total);
}

// ========== FORMATAR MOEDA ==========
function formatar(valor) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
}
