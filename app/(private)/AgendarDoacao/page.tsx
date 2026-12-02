"use client";

import { Formik } from "formik";
import { CustomAgendarAviso } from "@/componentes/CustomAgendarAviso/CustomAgendarAviso";
import { CustomAgendarSection } from "@/componentes/CustomAgendarSection/CustomAgendarSection";
import { CustomAgendarForm } from "@/componentes/CustomAgendarForm/CustomAgendarForm";
import { CustomAgendarSelectInput } from "@/componentes/CustomAgendarSelectInput/CustomAgendarSelectInput";
import { CustomAgendarNumberInput } from "@/componentes/CustomAgendarNumberInput/CustomAgendarNumberInput";
import { CustomAgendarDateInput } from "@/componentes/CustomAgendarDateInput/CustomAgendarDateInput";
import { CustomAgendarButton } from "@/componentes/CustomAgendarButton/CustomAgendarButton";
import { IAgendarSelectInput } from "@/interfaces/agendarSelectInput.interface";

export default function AgendarDoacao() {
    const url: string = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3010") + "/racao";

    const dadosIniciais = {
        tipoProduto: "",
        quantidadeDoacao: "",
        dataDoacao: ""
    }

    const tipoProdutoOptions: IAgendarSelectInput[] = [
        { id: 1, value: "racao", text: "Ração "},
        { id: 2, value: "petisco", text: "Petisco"}
    ];

    return(
        <>
            <CustomAgendarAviso firstText="Aceitamos apenas suprimentos lacrados e com a validade e lote de fabricação aparente." secondText={true} />

            <CustomAgendarSection>
                <Formik
                    initialValues={dadosIniciais}
                    enableReinitialize
                    onSubmit={async (values, {resetForm}) => {
                        try {
                            const body = {
                                tipo: values.tipoProduto,
                                quantidade: values.quantidadeDoacao,
                                dataAgendada: values.dataDoacao
                            };

                            const response = await fetch(`${url}/agendarDoacao`, {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json",
                                },
                                body: JSON.stringify(body)
                            })

                            const data = await response.json();

                            if (!response.ok) {
                                throw new Error("Erro ao realizar o agendamento.");
                            }
                            if (data.MS == "OK"){
                                alert("Agendamento realizado com sucesso!");
                            }
                            resetForm();
                        } catch (error) {
                            console.error(error)
                            alert("Erro ao realizar o agendamento.")
                        }
                    }}
                >
                    <CustomAgendarForm>
                        <CustomAgendarSelectInput forId="tipo" label="Tipo de produto" name="tipoProduto" options={tipoProdutoOptions} />

                        <CustomAgendarNumberInput forId="quantidade" label="Quantidade" name="quantidadeDoacao" placeholder="Digite aqui" />
                        
                        <CustomAgendarDateInput forId="data" label="Selecione um dia" name="dataDoacao" />

                        <CustomAgendarButton title="Agendar Doação" />
                        
                    </CustomAgendarForm>
                </Formik>
                <></>
            </CustomAgendarSection>
        </>
    )
}