// ========== FIREBASE CONFIG ==========
const firebaseConfig = {
  apiKey: "AIzaSyDsZUHfZ7EBatnMwwR4FKgPWLjZybIm9KI",
  authDomain: "walker-midia.firebaseapp.com",
  databaseURL: "https://walker-midia-default-rtdb.firebaseio.com",
  projectId: "walker-midia",
  storageBucket: "walker-midia.firebasestorage.app",
  messagingSenderId: "223143706690",
  appId: "1:223143706690:web:3c9e81a0d21173a59caddb"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const comprovantesRef = db.ref('comprovantes');

// ========== VARIÁVEIS ==========
let valorExtraido = 0;

// ========== CARREGAR LISTA E TOTAL AO ABRIR ==========
comprovantesRef.on('value', (snapshot) => {
    const dados = snapshot.val() || {};
    atualizarLista(dados);
    atualizarTotal(dados);
});

// ========== PROCESSAR IMAGEM COM OCR ==========
document.getElementById('btnProcessar').addEventListener('click', async () => {
    const arquivo = document.getElementById('arquivoComprovante').files[0];
    const status = document.getElementById('status');
    
    if (!arquivo) {
        status.textContent = "⚠️ Escolha uma imagem primeiro!";
        status.style.background = "#fed7d7";
        return;
    }

    status.textContent = "🔍 Lendo imagem... aguarde...";
    status.style.background = "#fef5e7";

    // Usar Tesseract.js para ler o texto da imagem
    const resultado = await Tesseract.recognize(arquivo, 'por', {
        logger: m => console.log(m)
    });

    const texto = resultado.data.text;
    console.log("Texto lido:\n", texto);

    // Extrair valor — procura padrões como R$ 1.234,56 ou 1234.56
    valorExtraido = extrairValor(texto);

    if (valorExtraido > 0) {
        document.getElementById('valorLido').textContent = formatarMoeda(valorExtraido);
        document.getElementById('resultado').style.display = "block";
        status.textContent = "✅ Valor encontrado!";
        status.style.background = "#c6f6d5";
    } else {
        status.textContent = "⚠️ Não consegui identificar o valor. Digite manualmente.";
        status.style.background = "#fef5e7";
        valorExtraido = prompt("Digite o valor: R$").replace(',', '.');
        document.getElementById('valorLido').textContent = formatarMoeda(parseFloat(valorExtraido));
        document.getElementById('resultado').style.display = "block";
    }
});

// ========== SALVAR NO FIREBASE ==========
document.getElementById('btnSalvar').addEventListener('click', () => {
    const descricao = document.getElementById('descricao').value || "Sem descrição";
    
    comprovantesRef.push({
        valor: valorExtraido,
        descricao: descricao,
        data: new Date().toLocaleString('pt-BR')
    });

    // Limpar
    document.getElementById('descricao').value = "";
    document.getElementById('resultado').style.display = "none";
    document.getElementById('status').textContent = "✅ Salvo com sucesso!";
    document.getElementById('status').style.background = "#c6f6d5";
    document.getElementById('arquivoComprovante').value = "";
    valorExtraido = 0;
});

// ========== FUNÇÕES AUXILIARES ==========
function extrairValor(texto) {
    // Padrões: R$ 1.234,56  ou  1234,56  ou  1.234.567,89
    const regex = /R\$\s*([\d.,]+)|([\d]+\.?[\d]*[,][\d]{2})/gi;
    let correspondencias = [...texto.matchAll(regex)];
    
    if (correspondencias.length === 0) return 0;
    
    // Pega o último valor encontrado (geralmente o valor final da transação)
    let ultimoValor = correspondencias[correspondencias.length - 1][1] || correspondencias[correspondencias.length - 1][2];
    
    // Converter para número: remove pontos de milhar, troca vírgula por ponto
    ultimoValor = ultimoValor.replace(/\./g, '').replace(',', '.');
    return parseFloat(ultimoValor);
}

function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
}

function atualizarLista(dados) {
    const lista = document.getElementById('listaComprovantes');
    lista.innerHTML = "";
    
    // Inverter para mostrar os mais recentes primeiro
    const itens = Object.entries(dados).reverse();
    
    itens.forEach(([id, item]) => {
        const div = document.createElement('div');
        div.className = "comprovante-item";
        div.innerHTML = `
            <strong>${formatarMoeda(item.valor)}</strong> — ${item.descricao}<br>
            <span class="data">${item.data}</span>
        `;
        lista.appendChild(div);
    });
}

function atualizarTotal(dados) {
    let total = 0;
    Object.values(dados).forEach(item => {
        total += parseFloat(item.valor);
    });
    document.getElementById('valorTotal').textContent = formatarMoeda(total);
}
