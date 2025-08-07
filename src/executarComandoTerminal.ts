import * as vscode from "vscode";

export async function executarComandoTerminal(
  comando: string,
  nomeTerminal: string = "ReactCommand"
) {
  const pastaProjeto = vscode.workspace
    .getConfiguration("reactcommand")
    .get<string>("pastaProjeto");

  if (!pastaProjeto) {
    vscode.window.showErrorMessage(
      "Diretório de trabalho não definido nas configurações."
    );
    return;
  }

  // Encerra terminal antigo se existir (para garantir cwd atualizado)
  let terminal = vscode.window.terminals.find((t) => t.name === nomeTerminal);
  if (terminal) {
    terminal.dispose();
  }

  terminal = vscode.window.createTerminal({
    name: nomeTerminal,
    cwd: pastaProjeto,
  });

  terminal.show();

  // Pode ser útil fazer cd explicitamente antes do comando
  terminal.sendText(`cd "${pastaProjeto}"`);
  terminal.sendText(comando);
}
