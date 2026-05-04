// ============ FUNÇÃO PARA APLICAR MÁSCARA DE CPF ============
function aplicarMascaraCPF(cpf) {
    if (!cpf) return '';
    cpf = String(cpf); // ← Adicione esta linha
    const cpfLimpo = cpf.replace(/\D/g, '');
    if (cpfLimpo.length !== 11) return cpfLimpo;
    return cpfLimpo.slice(0, 3) + '.' + cpfLimpo.slice(3, 6) + '.' + cpfLimpo.slice(6, 9) + '-' + cpfLimpo.slice(9);
}

// ============ FUNÇÃO VALIDADORA DE CPF ============
function validarCPF(cpf) {
    // Remove caracteres especiais
    const cpfLimpo = cpf.replace(/\D/g, '');

    // Valida comprimento
    if (cpfLimpo.length !== 11) {
        return false;
    }

    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1{10}$/.test(cpfLimpo)) {
        return false;
    }

    // Cálculo do primeiro dígito verificador
    let soma = 0;
    let multiplicador = 10;

    for (let i = 0; i < 9; i++) {
        soma += parseInt(cpfLimpo[i]) * multiplicador;
        multiplicador--;
    }

    let resto = soma % 11;
    let primeiroDigito = resto < 2 ? 0 : 11 - resto;

    // Verifica o primeiro dígito
    if (parseInt(cpfLimpo[9]) !== primeiroDigito) {
        return false;
    }

    // Cálculo do segundo dígito verificador
    soma = 0;
    multiplicador = 11;

    for (let i = 0; i < 10; i++) {
        soma += parseInt(cpfLimpo[i]) * multiplicador;
        multiplicador--;
    }

    resto = soma % 11;
    let segundoDigito = resto < 2 ? 0 : 11 - resto;

    // Verifica o segundo dígito
    if (parseInt(cpfLimpo[10]) !== segundoDigito) {
        return false;
    }

    return true;
}

// ============ FUNÇÕES AUXILIARES ============
function AtualizaListaBeneficiarios(beneficiarios) {
    var tbody = document.querySelector('#tblBeneficiarios tbody');
    if (!tbody) return;

    // Limpar a tabela usando método eficiente
    tbody.innerHTML = '';

    beneficiarios.forEach((beneficiario, i) => {
        const cpfBeneficiario = beneficiario.CPF || beneficiario.Cpf || '';
        const cpfFormatado = aplicarMascaraCPF(cpfBeneficiario);
        
        var row = document.createElement('tr');
        row.innerHTML = `
            <td>${cpfFormatado}</td>
            <td>${beneficiario.Nome}</td>
            <td>
                <button type="button" class="btn btn-primary btn-sm btn-alterar-beneficiario" data-index="${i}" data-nome="${beneficiario.Nome}" data-cpf="${String(cpfBeneficiario)}">Alterar</button>
                <button type="button" class="btn btn-primary btn-sm btn-excluir-beneficiario" data-index="${i}">Excluir</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function ExcluirBeneficiario(index) {
    console.log("Excluindo beneficiário no índice:", index);
    
    $.ajax({
        url: urlDeleteBeneficiario,
        type: 'POST',
        data: { index: index },
        dataType: 'json',
        success: function (response) {
            console.log("Resposta recebida:", response);
            
            if (response && response.Result === "OK" && Array.isArray(response.Data)) {
                AtualizaListaBeneficiarios(response.Data);
                ModalDialog("Sucesso!", "Beneficiário excluído com sucesso!");
            } else {
                ModalDialog("Erro", response.Message || "Erro ao excluir beneficiário");
            }
        },
        error: function (xhr, status, error) {
            console.error("Erro na exclusão:", status, error, xhr.responseText);
            ModalDialog("Erro", "Erro ao excluir: " + error);
        }
    });
}

function AlterarBeneficiario(index, nome, cpf) {
    $("tbody button").prop('disabled', true);
    $("#BtnAlterarBeneficiario").removeClass("hidden");
    $("#BtnCancelarBeneficiario").removeClass("hidden");
    $("#BtnIncluirBeneficiario").addClass("hidden");
    $("#NomeBeneficiario").val(nome);
    $("#CpfBeneficiario").val(aplicarMascaraCPF(cpf));
    $("#IndexBeneficiario").val(index);
}

function resetModalBeneficiarios() {
    $("#formCadastroBeneficiarios")[0].reset();
    $("tbody button").prop('disabled', false);
    $("#BtnAlterarBeneficiario").addClass("hidden");
    $("#BtnCancelarBeneficiario").addClass("hidden");
    $("#BtnIncluirBeneficiario").removeClass("hidden");
}

function ModalDialog(titulo, Texto) {
    var random = Math.random().toString().replace('.', '');
    var conteudo = '<div id="' + random + '" class="modal fade">' +
        '<div class="modal-dialog">' +
        '<div class="modal-content">' +
        '<div class="modal-header">' +
        '<button type="button" class="close" data-dismiss="modal" aria-hidden="true">×</button>' +
        '<h4 class="modal-title">' + titulo + '</h4>' +
        '</div>' +
        '<div class="modal-body">' +
        '<p>' + Texto + '</p>' +
        '</div>' +
        '<div class="modal-footer">' +
        '<button type="button" class="btn btn-default" data-dismiss="modal">Fechar</button>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>';

    $('body').append(conteudo);
    $('#' + random).modal('show');

    $('#' + random).on('hidden.bs.modal', function () {
        $(this).remove();
    });
}

// ============ INICIALIZAÇÃO DO DOCUMENTO ============
$(document).ready(function () {
    // Aplicar formatação de CPF no campo usando apenas JavaScript
    $('#CPF').on('input', function () {
        var value = this.value.replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);

        if (value.length <= 3) {
            this.value = value;
        } else if (value.length <= 6) {
            this.value = value.slice(0, 3) + '.' + value.slice(3);
        } else if (value.length <= 9) {
            this.value = value.slice(0, 3) + '.' + value.slice(3, 6) + '.' + value.slice(6);
        } else {
            this.value = value.slice(0, 3) + '.' + value.slice(3, 6) + '.' + value.slice(6, 9) + '-' + value.slice(9);
        }
    });

    // Aplicar formatação de CPF do beneficiário no campo usando apenas JavaScript
    $('#CpfBeneficiario').on('input', function () {
        var value = this.value.replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);

        if (value.length <= 3) {
            this.value = value;
        } else if (value.length <= 6) {
            this.value = value.slice(0, 3) + '.' + value.slice(3);
        } else if (value.length <= 9) {
            this.value = value.slice(0, 3) + '.' + value.slice(3, 6) + '.' + value.slice(6);
        } else {
            this.value = value.slice(0, 3) + '.' + value.slice(3, 6) + '.' + value.slice(6, 9) + '-' + value.slice(9);
        }
    });

    // Aplicar formatação de CEP no campo usando apenas JavaScript
    $('#CEP').on('input', function () {
        var value = this.value.replace(/\D/g, '');
        if (value.length > 8) value = value.slice(0, 8);

        if (value.length <= 5) {
            this.value = value;
        } else {
            this.value = value.slice(0, 5) + '-' + value.slice(5);
        }
    });

    // Aplicar formatação de Telefone no campo usando apenas JavaScript
    $('#Telefone').on('input', function () {
        var value = this.value.replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);

        if (value.length <= 2) {
            this.value = value;
        } else if (value.length <= 6) {
            this.value = '(' + value.slice(0, 2) + ') ' + value.slice(2);
        } else {
            this.value = '(' + value.slice(0, 2) + ') ' + value.slice(2, 7) + '-' + value.slice(7);
        }
    });

    // ============ DELEGAÇÃO DE EVENTOS PARA BOTÕES DE BENEFICIÁRIOS ============
    // Remover listeners antigos para evitar duplicação
    $(document).off('click', '.btn-alterar-beneficiario');
    $(document).off('click', '.btn-excluir-beneficiario');

    // Botão Alterar
    $(document).on('click', '.btn-alterar-beneficiario', function (e) {
        e.preventDefault();
        e.stopPropagation();
        
        var index = $(this).data('index');
        var nome = $(this).data('nome');
        var cpf = $(this).data('cpf');
        
        console.log("Alterando beneficiário:", index, nome);
        AlterarBeneficiario(index, nome, cpf);
    });

    // Botão Excluir
    $(document).on('click', '.btn-excluir-beneficiario', function (e) {
        e.preventDefault();
        e.stopPropagation();
        
        var index = $(this).data('index');
        console.log("Clicado botão excluir, índice:", index);
        
        if (confirm("Tem certeza que deseja excluir este beneficiário?")) {
            ExcluirBeneficiario(index);
        }
    });

    // ============ MODAL DE BENEFICIÁRIOS - AJUSTE PARA NÃO FECHAR AO CLICAR FORA ============
    $('#ModalBeneficiarios').on('show.bs.modal', function () {
        // Configurações para quando o modal for aberto
    }).on('hidden.bs.modal', function () {
        resetModalBeneficiarios();
    });

    // Apenas configura as opções, sem abrir automaticamente
    $('#ModalBeneficiarios').data({
        'bs.modal.options': {
            backdrop: 'static',  // Impede fechar ao clicar fora
            keyboard: false      // Impede fechar com tecla ESC
        }
    });

    $('#BtnModalBeneficiarios').click(function() {
        $('#ModalBeneficiarios').modal({
            backdrop: 'static',
            keyboard: false
        });
    });

    $('#BtnFecharModalBeneficiarios').click(function() {
        $('#ModalBeneficiarios').modal('hide');
        resetModalBeneficiarios();
    });

    // ============ FORMULÁRIO DE CADASTRO CLIENTE ============
    $('#formCadastro').on('submit', function (e) {
        e.preventDefault();

        // Validar CPF antes de enviar
        var cpf = $(this).find("#CPF").val();
        if (!validarCPF(cpf)) {
            ModalDialog("Erro de Validação", "CPF inválido. Por favor, verifique.");
            return;
        }

        $.ajax({
            url: urlPost,
            method: "POST",
            data: {
                "Nome": $(this).find("#Nome").val(),
                "CEP": $(this).find("#CEP").val(),
                "Email": $(this).find("#Email").val(),
                "Sobrenome": $(this).find("#Sobrenome").val(),
                "Nacionalidade": $(this).find("#Nacionalidade").val(),
                "Estado": $(this).find("#Estado").val(),
                "Cidade": $(this).find("#Cidade").val(),
                "Logradouro": $(this).find("#Logradouro").val(),
                "Telefone": $(this).find("#Telefone").val().replace(/\D/g, ''),
                "CPF": $(this).find("#CPF").val().replace(/\D/g, ''),
            },
            error: function (r) {
                if (r.status == 400)
                    ModalDialog("Ocorreu um erro", r.responseJSON.Message || r.responseJSON);
                else if (r.status == 500)
                    ModalDialog("Ocorreu um erro", "Ocorreu um erro interno no servidor.");
            },
            success: function (r) {
                var tbody = document.querySelector('#tblBeneficiarios tbody');
                if (tbody) tbody.innerHTML = '';
                ModalDialog("Sucesso!", r.Message || "Cadastro realizado com sucesso!");
                $("#formCadastro")[0].reset();
            }
        });
    });

    // ============ FORMULÁRIO DE BENEFICIÁRIOS ============
    $('#formCadastroBeneficiarios').on('submit', function (e) {
        e.preventDefault();

        // Validar CPF do beneficiário
        var cpf = $(this).find("#CpfBeneficiario").val();
        if (!validarCPF(cpf)) {
            ModalDialog("Erro de Validação", "CPF do beneficiário inválido. Por favor, verifique.");
            return;
        }

        $.ajax({
            url: urlPostBeneficiario,
            method: "POST",
            data: {
                "Nome": $(this).find("#NomeBeneficiario").val(),
                "CPF": $(this).find("#CpfBeneficiario").val().replace(/\D/g, '')
            },
            error: function (r) {
                if (r.status == 400)
                    ModalDialog("Ocorreu um erro", r.responseJSON.Message || r.responseJSON);
                else if (r.status == 500)
                    ModalDialog("Ocorreu um erro", "Ocorreu um erro interno no servidor.");
            },
            success: function (r) {
                if (r.Result === "OK") {
                    const beneficiarios = r.Data;
                    AtualizaListaBeneficiarios(beneficiarios);
                    $("#formCadastroBeneficiarios")[0].reset();
                    ModalDialog("Sucesso!", "Beneficiário incluído com sucesso!");
                } else if (r.Result === "ERROR") {
                    ModalDialog("Ocorreu um erro", r.Message);
                }
            }
        });
    });

    // ============ BOTÕES DE BENEFICIÁRIOS ============
    $('#BtnAlterarBeneficiario').on('click', function (e) {
        e.preventDefault();

        var cpf = $("#CpfBeneficiario").val();
        if (!validarCPF(cpf)) {
            ModalDialog("Erro de Validação", "CPF do beneficiário inválido. Por favor, verifique.");
            return;
        }

        $.ajax({
            url: urlPutBeneficiario,
            method: "POST",
            data: {
                "Nome": $("#NomeBeneficiario").val(),
                "CPF": $("#CpfBeneficiario").val().replace(/\D/g, ''),
                "index": $("#IndexBeneficiario").val()
            },
            error: function (r) {
                if (r.status == 400)
                    ModalDialog("Ocorreu um erro", r.responseJSON.Message || r.responseJSON);
                else if (r.status == 500)
                    ModalDialog("Ocorreu um erro", "Ocorreu um erro interno no servidor.");
            },
            success: function (r) {
                if (r.Result === "OK") {
                    const beneficiarios = r.Data;
                    AtualizaListaBeneficiarios(beneficiarios);
                    resetModalBeneficiarios();
                    ModalDialog("Sucesso!", "Beneficiário alterado com sucesso!");
                } else if (r.Result === "ERROR") {
                    ModalDialog("Ocorreu um erro", r.Message);
                }
            }
        });
    });

    $('#BtnCancelarBeneficiario').on('click', function (e) {
        e.preventDefault();
        resetModalBeneficiarios();
    });
});