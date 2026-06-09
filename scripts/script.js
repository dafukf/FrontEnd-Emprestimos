const clientesFicticios = [
    {
        cpf: '111.111.111-11',
        nome: 'Carlos Eduardo da Silva',
        contas: [
            'Agência 0001 | Conta 10245-8 (Corrente)',
            'Agência 0001 | Conta 55432-1 (Poupança)',
        ],
    },
    {
        cpf: '222.222.222-22',
        nome: 'Mariana Souza Santos',
        contas: ['Agência 1234 | Conta 98765-0 (Corrente)'],
    },
]

const campoCpf = document.getElementById('cpf')
const btnBuscar = document.getElementById('btn-buscar')
const campoValor = document.getElementById('valor-solicitado')
const campoJuros = document.getElementById('taxa-juros')
const campoParcelas = document.getElementById('num-parcelas')
const campoVencimento = document.getElementById('primeiro-vencimento')
const btnEfetivar = document.getElementById('btn-efetivar')
const divDadosCliente = document.getElementById('dados-cliente-encontrado')

campoCpf.addEventListener('input', function () {
    let valor = this.value.replace(/\D/g, '')
    if (valor.length > 3 && valor.length <= 6) {
        valor = valor.replace(/^(\d{3})(\d)/, '$1.$2')
    } else if (valor.length > 6 && valor.length <= 9) {
        valor = valor.replace(/^(\d{3})(\d{3})(\d)/, '$1.$2.$3')
    } else if (valor.length > 9) {
        valor = valor.replace(/^(\d{3})(\d{3})(\d{3})(\d)/, '$1.$2.$3-$4')
    }
    this.value = valor
})

btnBuscar.addEventListener('click', function () {
    const cpfDigitado = campoCpf.value

    if (cpfDigitado.length < 14) {
        alert('Por favor, digite o CPF completo!')
        return
    }

    const clienteEncontrado = clientesFicticios.find(
        (cliente) => cliente.cpf === cpfDigitado,
    )

    if (!clienteEncontrado) {
        alert('⚠️ CPF informado não foi encontrado nos registros!')
        bloquearCondicoesEmprestimo()
    } else {
        desbloquearCondicoesEmprestimo(clienteEncontrado)
    }
})

function desbloquearCondicoesEmprestimo(cliente) {
    campoValor.disabled = false
    campoJuros.disabled = false
    campoParcelas.disabled = false
    campoVencimento.disabled = false
    btnEfetivar.disabled = false

    let opcionesContas = ''
    cliente.contas.forEach((conta) => {
        opcionesContas += `<option value="${conta}">${conta}</option>`
    })

    divDadosCliente.innerHTML = `
        <p style="margin-top: 15px; font-weight: bold; color: #3b66cb;">👤 Cliente: ${cliente.nome}</p>
        <div style="margin-top: 10px;">
            <label for="conta-cliente">CONTA PARA DEPÓSITO</label>
            <select id="conta-cliente">${opcionesContas}</select>
        </div>
    `
    divDadosCliente.style.display = 'block'
}

function bloquearCondicoesEmprestimo() {
    campoValor.disabled = true
    campoJuros.disabled = true
    campoParcelas.disabled = true
    campoVencimento.disabled = true
    btnEfetivar.disabled = true

    campoValor.value = ''
    campoParcelas.value = '12'
    campoVencimento.value = ''

    divDadosCliente.style.display = 'none'
    divDadosCliente.innerHTML = ''
    atualizarVisores(0, 0, 0)
}

campoValor.addEventListener('input', calcularEmprestimo)
campoJuros.addEventListener('change', calcularEmprestimo)
campoParcelas.addEventListener('input', calcularEmprestimo)

function calcularEmprestimo() {
    const valor = parseFloat(campoValor.value)
    const taxa = parseFloat(campoJuros.value)
    const parcelas = parseInt(campoParcelas.value)

    if (isNaN(valor) || valor <= 0 || isNaN(parcelas) || parcelas <= 0) {
        atualizarVisores(0, 0, 0)
        return
    }

    const topoFormula = taxa * Math.pow(1 + taxa, parcelas)
    const baixoFormula = Math.pow(1 + taxa, parcelas) - 1
    const valorParcela = valor * (topoFormula / baixoFormula)

    const valorTotalPagar = valorParcela * parcelas
    const totalJurosAcumulado = valorTotalPagar - valor

    atualizarVisores(valorParcela, valorTotalPagar, totalJurosAcumulado)
}

function atualizarVisores(parcela, total, juros) {
    document.querySelector('#visor-parcela h3').innerText =
        parcela.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    document.querySelector('#visor-total h3').innerText = total.toLocaleString(
        'pt-BR',
        { style: 'currency', currency: 'BRL' },
    )
    document.querySelector('.juros-detalhe').innerText =
        `Total de Juros: ${juros.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`
}

btnEfetivar.addEventListener('click', function () {
    alert('🎉 Empréstimo efetivado com sucesso!')
    bloquearCondicoesEmprestimo()
    campoCpf.value = ''
})
