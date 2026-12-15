import { NextRequest } from "next/server";
import { protegerRotas } from "./lib/protegerRotas";

export async function proxy(requisicao: NextRequest) {
    return protegerRotas(requisicao);
}

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/cartoes/:path*",
        "/lancamentos/:path*",
        "/categorias/:path*",
        "/usuarios/:path*",
        "/retiradas/:path*"
    ]
};