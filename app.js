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

// ========== PREVISUALIZAR FOTO ESCOLHIDA ==========
document.getElementById('arquivoFoto').addEventListener('change', function(e) {
    const arquivo = e.target.files[0];
    if (arquivo) {
        const leitor = new FileReader();
        leitor.onload = function(event) {
            document.getElementById('previewImagem').src = event.target.result;
            document.getElementById('previewImagem').style.display = "block";
        };
        leitor.readAsDataURL(arquivo);
    }
});

// ========== LER FOTO COM OCR ==========
async function lerComprovante() {
    const arquivo = document.getElementById('arquivoFoto').files[0];
    const msgAviso = document.getElementById('msgAviso');
    
    if (!arquivo) {
        msgAviso.textContent = "⚠️ Escolha uma foto primeiro!";
        msgAviso.style.display = "block";
        return;
    }

    msgAviso.textContent = "🔍 Lendo imagem... pode demorar uns segundos...";
    msgAviso.style.display = "block";

    try {
        const resultado = await Tesseract.recognize(arquivo, 'por');
        const texto = resultado.data.text;
        console.log("Texto lido:\n", texto);

        const valorEncontrado = extrairValor(texto);

        if (valorEncontrado > 0) {
            document.getElementById('valor').value = valorEncontrado.toFixed(2).replace('.', ',');
            msgAviso.textContent = "✅ Valor encontrado! Confira e clique em Salvar";
            msgAviso.style.background = "#c6f6d5";
            msgAviso.style.color = "#22543d";
        } else {
            msgAviso.textContent = "⚠️ Não consegui ler. Digite o valor manualmente abaixo.";
        }
    } catch (erro) {
        msgAviso.textContent = "❌ Erro ao ler. Digite o valor abaixo.";
    }
}

// ========== SALVAR NO FIREBASE ==========
function salvar() {
    const valorCampo = document.getElementById('valor').value;
    const descricao = document.getElementById('descricao').value;

    if (!valorCampo || !descricao) {
        alert("⚠️ Preencha valor e descrição!");
        return;
    }

    const valor = parseFloat(valorCampo.replace(',', '.'));

    if (isNaN(valor) || valor <= 0) {
        alert("⚠️ Digite um valor válido!");
        return;
    }

    ref.push({
        valor: valor,
        descricao: descricao,
        data: new Date().toLocaleString('pt-BR')
    });

    // Limpar tudo
    document.getElementById('valor').value = "";
    document.getElementById('descricao').value = "";
    document.getElementById('arquivoFoto').value = "";
    document.getElementById('previewImagem').style.display = "none";
    document.getElementById('msgAviso').style.display = "none";
    
    const msg = document.getElementById('msgSucesso');
    msg.style.display = "block";
    setTimeout(() => msg.style.display = "none", 2500);
}

// ========== EXTRAIR VALOR DO TEXTO ==========
function extrairValor(texto) {
    const regex = /R\$\s*([\d.,]+)|([\d]+\.?[\d]*[,][\d]{2})/gi;
    const correspondencias = [...texto.matchAll(regex)];
    
    if (correspondencias.length === 0) return 0;
    
    const ultimo = correspondencias[correspondencias.length - 1][1] || 
                   correspondencias[correspondencias.length - 1][2];
    
    const limpo = ultimo.replace(/\./g, '').replace(',', '.');
    return parseFloat(limpo);
}

// ========== MOSTRAR LISTA ==========
function mostrarLista(dados) {
    const lista = document.getElementById('lista');
    lista.innerHTML = "";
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
