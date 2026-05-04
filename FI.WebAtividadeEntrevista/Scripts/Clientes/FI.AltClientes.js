function mascaraCPF(cpf) {
    if (!cpf) return '';
    let value = String(cpf);
    value = value.replace(/\D/g, "");

    if (value.length <= 3) {
        return value;
    } else if (value.length <= 6) {
        return value.slice(0, 3) + '.' + value.slice(3);
    } else if (value.length <= 9) {
        return value.slice(0, 3) + '.' + value.slice(3, 6) + '.' + value.slice(6);
    } else {
        return value.slice(0, 3) + '.' + value.slice(3, 6) + '.' + value.slice(6, 9) + '-' + value.slice(9);
    }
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

function AtualizaListaBeneficiarios(beneficiarios) {
    var tbody = document.querySelector('#tblBeneficiarios tbody');
    if (!tbody) {
        console.error("Elemento #tblBeneficiarios tbody não encontrado");
        return;
    }

    tbody.innerHTML = '';

    if (!beneficiarios || beneficiarios.length === 0) {
        console.log("Nenhum beneficiário para exibir");
        return;
    }

    beneficiarios.forEach((beneficiario, i) => {
        const cpfBeneficiario = beneficiario.CPF || beneficiario.Cpf || '';
        const cpfFormatado = mascaraCPF(cpfBeneficiario);
        const nomeBeneficiario = beneficiario.Nome || '';

        var row = `
        <tr>
            <td>${cpfFormatado}</td>
            <td>${nomeBeneficiario}</td>
            <td>
                <button type="button" class="btn btn-primary btn-sm" onclick="AlterarBeneficiario(${i},'${nomeBeneficiario.replace(/'/g, "\\'")}','${cpfBeneficiario}')">Alterar</button>
                <button type="button" class="btn btn-primary btn-sm" onclick="ExcluirBeneficiario(${i})">Excluir</button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    })
}

function ExcluirBeneficiario(id) {
    console.log("Excluindo beneficiário no índice:", id);
    
    $.ajax({
        url: urlDeleteBeneficiario,
        type: 'POST',
        data: { index: id },  // ← Alterado de "Id" para "index"
        dataType: 'json',
        success: function (response) {
            console.log("Resposta recebida:", response);
            try {
                // Trata diferentes formatos de resposta
                if (response && (response.Data || response.data)) {
                    const beneficiarios = response.Data || response.data;
                    AtualizaListaBeneficiarios(beneficiarios);
                    ModalDialog("Sucesso!", "Beneficiário excluído com sucesso!");
                } else if (response && response.Result === "OK") {
                    const beneficiarios = response.beneficiarios || [];
                    AtualizaListaBeneficiarios(beneficiarios);
                    ModalDialog("Sucesso!", "Beneficiário excluído com sucesso!");
                } else {
                    console.error("Formato de resposta inesperado:", response);
                    ModalDialog("Aviso", "Beneficiário excluído, mas não foi possível atualizar a lista.");
                }
            } catch (error) {
                console.error("Erro ao processar resposta:", error);
                ModalDialog("Erro", "Erro ao processar resposta do servidor: " + error.message);
            }
        },
        error: function (xhr, status, error) {
            console.error("Erro ao excluir:", status, error);
            console.error("Resposta do servidor:", xhr.responseText);
            ModalDialog("Ocorreu um erro", "Erro ao excluir beneficiário: " + error);
        }
    });
}

function AlterarBeneficiario(id, nome, cpf) {
    console.log("Alterando beneficiário:", id, nome, cpf);
    $("tbody button").prop('disabled', true);
    $("#BtnAlterarBeneficiario").removeClass("hidden");
    $("#BtnCancelarBeneficiario").removeClass("hidden");
    $("#BtnIncluirBeneficiario").addClass("hidden");
    $("#NomeBeneficiario").val(nome);
    $("#CpfBeneficiario").val(mascaraCPF(cpf));
    $("#IndexBeneficiario").val(id);
}

function resetModalBeneficiarios() {
    $("#formCadastroBeneficiarios")[0].reset();
    $("tbody button").prop('disabled', false);
    $("#BtnAlterarBeneficiario").addClass("hidden");
    $("#BtnCancelarBeneficiario").addClass("hidden");
    $("#BtnIncluirBeneficiario").removeClass("hidden");
}

// Função para aplicar máscara de CEP
function mascaraCEP(cep) {
    if (!cep) return '';
    let value = String(cep).replace(/\D/g, "");
    if (value.length > 8) value = value.slice(0, 8);
    value = value.replace(/(\d{5})(\d)/, "$1-$2");
    return value;
}

// Função para aplicar máscara de Telefone
function mascaraTelefone(telefone) {
    if (!telefone) return '';
    let value = String(telefone).replace(/\D/g, "");
    if (value.length > 11) value = value.slice(0, 11);
    value = value.replace(/(\d{2})(\d)/, "($1) $2");
    value = value.replace(/(\d{5})(\d)/, "$1-$2");
    return value;
}

$(document).ready(function () {
    console.log("Documento pronto. obj:", obj);
    
    var tbody = document.querySelector('#tblBeneficiarios tbody');

    // ============ CONFIGURAÇÃO DO MODAL ============
    // Remover listeners antigos para evitar duplicação
    $(document).off('click', '#BtnModalBeneficiarios');
    $(document).off('click', '#BtnFecharModalBeneficiarios');
    $(document).off('hidden.bs.modal', '#ModalBeneficiarios');

    $('#BtnModalBeneficiarios').on('click', function() {
        console.log("Abrindo modal de beneficiários");
        $('#ModalBeneficiarios').modal({
            backdrop: 'static',
            keyboard: false,
            show: true
        });
    });

    $('#BtnFecharModalBeneficiarios').on('click', function() {
        console.log("Fechando modal de beneficiários");
        $('#ModalBeneficiarios').modal('hide');
        resetModalBeneficiarios();
    });

    // Prevenir fechamento ao clicar fora ou pressionar ESC
    $('#ModalBeneficiarios').on('hide.bs.modal', function(e) {
        // Permitir fechamento apenas se o botão fechar foi clicado
        if ($(e.target).closest('#BtnFecharModalBeneficiarios').length === 0 && 
            !$(document.activeElement).is('#BtnFecharModalBeneficiarios')) {
            // Verificar se foi clicado no botão fechar
            return true;
        }
    });

    $('#ModalBeneficiarios').on('hidden.bs.modal', function() {
        console.log("Modal fechado");
        resetModalBeneficiarios();
    });

    // Aplicar máscaras de entrada em tempo real
    $("#CPF").on('input', function() {
        let value = $(this).val();
        value = value.replace(/\D/g, "");
        if (value.length > 11) value = value.slice(0, 11);
        
        if (value.length <= 3) {
            $(this).val(value);
        } else if (value.length <= 6) {
            $(this).val(value.slice(0, 3) + '.' + value.slice(3));
        } else if (value.length <= 9) {
            $(this).val(value.slice(0, 3) + '.' + value.slice(3, 6) + '.' + value.slice(6));
        } else {
            $(this).val(value.slice(0, 3) + '.' + value.slice(3, 6) + '.' + value.slice(6, 9) + '-' + value.slice(9));
        }
    });

    $("#CpfBeneficiario").on('input', function() {
        let value = $(this).val();
        value = value.replace(/\D/g, "");
        if (value.length > 11) value = value.slice(0, 11);
        
        if (value.length <= 3) {
            $(this).val(value);
        } else if (value.length <= 6) {
            $(this).val(value.slice(0, 3) + '.' + value.slice(3));
        } else if (value.length <= 9) {
            $(this).val(value.slice(0, 3) + '.' + value.slice(3, 6) + '.' + value.slice(6));
        } else {
            $(this).val(value.slice(0, 3) + '.' + value.slice(3, 6) + '.' + value.slice(6, 9) + '-' + value.slice(9));
        }
    });

    $("#CEP").on('input', function() {
        $(this).val(mascaraCEP($(this).val()));
    });

    $("#Telefone").on('input', function() {
        $(this).val(mascaraTelefone($(this).val()));
    });

    // Carregar dados do cliente quando o documento está pronto
    if (obj && obj !== null) {
        console.log("Carregando dados do cliente:", obj);
        
        setTimeout(function() {
            $('#formCadastro').length > 0 ? console.log("Formulário encontrado") : console.error("Formulário NÃO encontrado");
            
            $('#formCadastro #Id').val(obj.Id || 0);
            $('#formCadastro #Nome').val(obj.Nome || '');
            $('#formCadastro #Sobrenome').val(obj.Sobrenome || '');
            $('#formCadastro #CPF').val(mascaraCPF(obj.CPF || ''));
            $('#formCadastro #Nacionalidade').val(obj.Nacionalidade || '');
            $('#formCadastro #CEP').val(mascaraCEP(obj.CEP || ''));
            $('#formCadastro #Estado').val(obj.Estado || '');
            $('#formCadastro #Cidade').val(obj.Cidade || '');
            $('#formCadastro #Logradouro').val(obj.Logradouro || '');
            $('#formCadastro #Email').val(obj.Email || '');
            $('#formCadastro #Telefone').val(mascaraTelefone(obj.Telefone || ''));
            
            console.log("Dados carregados com sucesso!");
        }, 100);
    } else {
        console.warn("obj é nulo ou indefinido");
    }

    // Carregar beneficiários
    if (beneficiarios && beneficiarios.length > 0) {
        console.log("Carregando beneficiários:", beneficiarios);
        AtualizaListaBeneficiarios(beneficiarios);
    } else {
        console.log("Nenhum beneficiário a carregar");
    }

    $('#formCadastro').submit(function (e) {
        e.preventDefault();

        const cpf = $('#formCadastro #CPF').val().replace(/\D/g, '');
        if (cpf.length !== 11) {
            ModalDialog("Erro de Validação", "CPF deve conter 11 dígitos.");
            return;
        }

        $.ajax({
            url: urlPost,
            method: "POST",
            data: {
                "Id": $(this).find("#Id").val(),
                "Nome": $(this).find("#Nome").val(),
                "Sobrenome": $(this).find("#Sobrenome").val(),
                "CEP": $(this).find("#CEP").val().replace(/\D/g, ""),
                "Email": $(this).find("#Email").val(),
                "Nacionalidade": $(this).find("#Nacionalidade").val(),
                "Estado": $(this).find("#Estado").val(),
                "Cidade": $(this).find("#Cidade").val(),
                "Logradouro": $(this).find("#Logradouro").val(),
                "Telefone": $(this).find("#Telefone").val().replace(/\D/g, ""),
                "CPF": cpf
            },
            error: function (r) {
                console.error("Erro:", r);
                if (r.status == 400)
                    ModalDialog("Ocorreu um erro", r.responseJSON);
                else if (r.status == 500)
                    ModalDialog("Ocorreu um erro", "Ocorreu um erro interno no servidor.");
            },
            success: function (r) {
                ModalDialog("Sucesso!", r)
                setTimeout(function() {
                    window.location.href = urlRetorno;
                }, 1500);
            }
        });
    })

    $('#formCadastroBeneficiarios').submit(function (e) {
        e.preventDefault();

        $.ajax({
            url: urlPostBeneficiario,
            method: "POST",
            data: {
                "Nome": $(this).find("#NomeBeneficiario").val(),
                "Cpf": $(this).find("#CpfBeneficiario").val().replace(/\D/g, "")
            },
            error: function (r) {
                console.error("Erro:", r);
                if (r.status == 400)
                    ModalDialog("Ocorreu um erro", r.responseJSON);
                else if (r.status == 500)
                    ModalDialog("Ocorreu um erro", "Ocorreu um erro interno no servidor.");
            },
            success: function (r) {
                if (r.Data) {
                    AtualizaListaBeneficiarios(r.Data);
                    $("#formCadastroBeneficiarios")[0].reset();
                    ModalDialog("Sucesso!", "Beneficiário incluído com sucesso!");
                }
            }
        });
    })

    $('#BtnAlterarBeneficiario').click(function (e) {
        e.preventDefault();
        
        $.ajax({
            url: urlPutBeneficiario,
            method: "POST",
            data: {
                "model": {
                    "Nome": $("#NomeBeneficiario").val(),
                    "Cpf": $("#CpfBeneficiario").val().replace(/\D/g, "")
                },
                "Index": $("#IndexBeneficiario").val(),
            },
            error: function (r) {
                console.error("Erro:", r);
                if (r.status == 400)
                    ModalDialog("Ocorreu um erro", r.responseJSON);
                else if (r.status == 500)
                    ModalDialog("Ocorreu um erro", "Ocorreu um erro interno no servidor.");
            },
            success: function (r) {
                if (r.Data) {
                    AtualizaListaBeneficiarios(r.Data);
                    resetModalBeneficiarios();
                    ModalDialog("Sucesso!", "Beneficiário alterado com sucesso!");
                }
            }
        });
    });

    $('#BtnCancelarBeneficiario').click((e) => {
        e.preventDefault();
        resetModalBeneficiarios();
    })

})

function ModalDialog(titulo, texto) {
    var random = Math.random().toString().replace('.', '');
    var conteudoModal = '<div id="' + random + '" class="modal fade">                                                               ' +
        '        <div class="modal-dialog">                                                                                 ' +
        '            <div class="modal-content">                                                                            ' +
        '                <div class="modal-header">                                                                         ' +
        '                    <button type="button" class="close" data-dismiss="modal" aria-hidden="true">×</button>         ' +
        '                    <h4 class="modal-title">' + titulo + '</h4>                                                    ' +
        '                </div>                                                                                             ' +
        '                <div class="modal-body">                                                                           ' +
        '                    <p>' + texto + '</p>                                                                           ' +
        '                </div>                                                                                             ' +
        '                <div class="modal-footer">                                                                         ' +
        '                    <button type="button" class="btn btn-default" data-dismiss="modal">Fechar</button>             ' +
        '                                                                                                                   ' +
        '                </div>                                                                                             ' +
        '            </div><!-- /.modal-content -->                                                                         ' +
        '  </div><!-- /.modal-dialog -->                                                                                    ' +
        '</div> <!-- /.modal -->                                                                                        ';

    $('body').append(conteudoModal);
    $('#' + random).modal('show');
}
// ============ MODAL DE BENEFICIÁRIOS - AJUSTE PARA NÃO FECHAR AO CLICAR FORA ============
$('#ModalBeneficiarios').on('show.bs.modal', function () {
    // Configurações para quando o modal for aberto
}).on('hidden.bs.modal', function () {
    resetModalBeneficiarios();
});