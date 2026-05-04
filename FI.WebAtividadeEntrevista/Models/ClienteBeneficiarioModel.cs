using FI.AtividadeEntrevista.BLL;
using FI.AtividadeEntrevista.DML;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text.RegularExpressions;
using System.Web;
using WebAtividadeEntrevista.Helper;

namespace WebAtividadeEntrevista.Models
{
    public class ClienteBeneficiarioModel
    {
        public ClienteModel Cliente { get; set; }
        public List<Beneficiario> Beneficiarios { get; set; }

        public ClienteBeneficiarioModel()
        {
            Beneficiarios = new List<Beneficiario>();
        }

    }


        public class BeneficiarioModel
        {
            /// <summary>
            /// ID
            /// </summary>
            public long Id { get; set; }

            /// <summary>
            /// Nome
            /// </summary>
            public string Nome { get; set; }

            /// <summary>
            /// CPF
            /// </summary>
            /// [Required]
            [ValidaCPF(ErrorMessage = "Digite um CPF válido")]
            [StringLength(14, MinimumLength = 11)]
            [RegularExpression(@"^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$", ErrorMessage = "CPF inválido")]
            public string CPF { get; set; }

            public long IdCliente { get; set; }

            public bool ExisteCpf(string Cpf, List<Beneficiario> Beneficiarios)
            {
                var cpfNum = StringFunctions.SoNumeroString(Cpf);
                Beneficiario BeneficiarioCpfExiste = Beneficiarios.Find(
                    c => StringFunctions.SoNumeroString(c.CPF) == cpfNum
                );

                return BeneficiarioCpfExiste != null;
            }
        }
    }
