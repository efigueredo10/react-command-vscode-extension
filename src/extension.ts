import * as vscode from "vscode";
import { executarComandoTerminal } from "./executarComandoTerminal";

type Acao = "gerar_tela_comum" | "gerar_tela_listagem";

const comandos: Record<Acao, string> = {
  gerar_tela_comum: "rc tela",
  gerar_tela_listagem: "rc tela listagem",
};

export function activate(context: vscode.ExtensionContext) {
  const treeDataProvider = new TelaTreeDataProvider();
  vscode.window.registerTreeDataProvider("gerarTelaView", treeDataProvider);

  context.subscriptions.push(
    vscode.commands.registerCommand(
      "reactcommand.gerarTela.executar",
      (item: TelaItem) => {
        if (item?.callback) {
          item.callback();
        } else {
          vscode.window.showErrorMessage("Nenhuma ação associada ao item.");
        }
      }
    )
  );

  const setarDiretorioTrabalho = vscode.commands.registerCommand(
    "reactcommand.setarDiretorioTrabalho",
    async (uri: vscode.Uri) => {
      if (!uri || !uri.fsPath) {
        vscode.window.showErrorMessage(
          "Nenhum diretório ou arquivo foi selecionado."
        );
        return;
      }

      const caminho = uri.fsPath;

      await vscode.workspace
        .getConfiguration("reactcommand")
        .update("pastaProjeto", caminho, vscode.ConfigurationTarget.Global);

      vscode.window.showInformationMessage(
        `Diretório de trabalho definido: ${caminho}`
      );

      // Aqui dispara o evento para atualizar o tree
      treeDataProvider.refresh();
    }
  );

  context.subscriptions.push(setarDiretorioTrabalho);
}

export function deactivate() {}

class TelaItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly command?: vscode.Command,
    public readonly callback?: () => void // ← campo customizado
  ) {
    super(label, collapsibleState);
  }
}

class TelaTreeDataProvider implements vscode.TreeDataProvider<TelaItem> {
  private _onDidChangeTreeData: vscode.EventEmitter<TelaItem | undefined> =
    new vscode.EventEmitter<TelaItem | undefined>();
  readonly onDidChangeTreeData: vscode.Event<TelaItem | undefined> =
    this._onDidChangeTreeData.event;

  // método que dispara a atualização da árvore
  refresh(): void {
    this._onDidChangeTreeData.fire(undefined);
  }

  getTreeItem(element: TelaItem): vscode.TreeItem {
    return element;
  }

  getChildren(element?: TelaItem): Thenable<TelaItem[]> {
    if (!element) {
      const pastaProjeto =
        vscode.workspace
          .getConfiguration("reactcommand")
          .get<string>("pastaProjeto") || "Nenhum";
      return Promise.resolve([
        new TelaItem(
          `📁 Diretório: ${pastaProjeto}`,
          vscode.TreeItemCollapsibleState.None
        ),
        new TelaItem("Criar Tela", vscode.TreeItemCollapsibleState.Expanded),
      ]);
    }

    if (element.label === "Criar Tela") {
      const comum = new TelaItem(
        "Comum",
        vscode.TreeItemCollapsibleState.None,
        {
          command: "reactcommand.gerarTela.executar",
          title: "Executar",
          arguments: [], // não passa nada aqui ainda
        },
        () => executarComandoTerminal(comandos.gerar_tela_comum)
      );

      const listagem = new TelaItem(
        "Listagem",
        vscode.TreeItemCollapsibleState.None,
        {
          command: "reactcommand.gerarTela.executar",
          title: "Executar",
          arguments: [],
        },
        () => executarComandoTerminal(comandos.gerar_tela_listagem)
      );

      // Como o callback está dentro do item, podemos usar o item em si como argumento
      comum.command!.arguments = [comum];
      listagem.command!.arguments = [listagem];

      return Promise.resolve([comum, listagem]);
    }

    return Promise.resolve([]);
  }
}
