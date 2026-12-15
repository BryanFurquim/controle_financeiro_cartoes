import { NextRequest, NextResponse } from "next/server";

export async function protegerRotas(
    requisicao: NextRequest
): Promise<NextResponse> {
    const sessao = requisicao.cookies.get("acesso_usuario");
    const acessoSalvo = requisicao.cookies.get("acesso_salvo");

    if (!sessao && !acessoSalvo) {
        return NextResponse.redirect(
            new URL("/", requisicao.url)
        );
    }

    try {
        const cookies = [sessao, acessoSalvo]
            .filter((cookie) => cookie !== undefined)
            .map((cookie) => `${cookie.name}=${cookie.value}`)
            .join("; ");

        const resposta = await fetch(
            "http://localhost/controle_financeiro/controle_financeiro_cartoes/php/verificarAcesso.php",
            {
                method: "GET",
                headers: {
                    Cookie: cookies
                },
                cache: "no-store",
                redirect: "error",
                signal: AbortSignal.timeout(5000)
            }
        );

        if (!resposta.ok) {
            return NextResponse.redirect(
                new URL("/", requisicao.url)
            );
        }

        const dados = await resposta.json();

        if (dados.autenticado !== true) {
            return NextResponse.redirect(
                new URL("/", requisicao.url)
            );
        }

        const cookiesRecebidos = resposta.headers.getSetCookie();

        const cookiesAtualizados = new Map(
            requisicao.cookies.getAll().map(
                (cookie) => [cookie.name, cookie.value]
            )
        );

        for (const cookie of cookiesRecebidos) {
            const primeiraParte = cookie.split(";")[0];
            const separador = primeiraParte.indexOf("=");

            if (separador === -1) {
                continue;
            }

            const nome = primeiraParte.slice(0, separador);
            const valor = primeiraParte.slice(separador + 1);

            if (nome === "acesso_usuario" || nome === "acesso_salvo") {
                if (valor) {
                    cookiesAtualizados.set(nome, valor);
                } else {
                    cookiesAtualizados.delete(nome);
                }
            }
        }

        const cabecalhos = new Headers(requisicao.headers);

        cabecalhos.set(
            "Cookie",
            Array.from(cookiesAtualizados)
                .map(([nome, valor]) => `${nome}=${valor}`)
                .join("; ")
        );

        const respostaNext = NextResponse.next({
            request: {
                headers: cabecalhos
            }
        });

        for (const cookie of cookiesRecebidos) {
            respostaNext.headers.append("Set-Cookie", cookie);
        }

        return respostaNext;

    } catch (erro) {
        console.error("Erro ao verificar o acesso:", erro);

        return NextResponse.redirect(
            new URL("/", requisicao.url)
        );
    }
}