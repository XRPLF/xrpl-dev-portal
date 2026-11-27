---
html: server-wont-start.html
parent: troubleshoot-the-xrpld-server.html
seo:
    description: xrpldサーバが起動しない原因となると思われる問題とその解決方法です。
labels:
  - コアサーバ
---
# xrpldサーバが起動しない

このページでは、[`xrpld`サーバ](../../concepts/networks-and-servers/index.md)が起動しない際に考えられる原因とその修正方法を説明します。

以下の手順では、サポートされているプラットフォームに[`xrpld`がインストール](../installation/index.md)されていることを前提としています。

## ファイル記述子の制限

一部のLinuxバリアントでは、`xrpld`を実行しようとすると以下のようなエラーメッセージが出力されることがあります。

```text
WARNING: There are only 1024 file descriptors (soft limit) available, which
limit the number of simultaneous connections.
```

これは、セキュリティの点からシステムで1つのプロセスが開くことができるファイルの数に制限があるが、その制限が`xrpld`にとっては少なすぎる場合に発生します。この問題を修正するには、**ルートアクセス権限が必要です**。以下の手順に従い、`xrpld`が開くことができるファイルの数を増やします。

1. 次の行を`/etc/security/limits.conf`ファイルの終わりに追加します。

    ```
    *                soft    nofile          65536
    *                hard    nofile          65536
    ```

2. [開くことができるファイルの数のハード制限](https://ss64.com/bash/ulimit.html)が現在`65536`であることを確認します。

    ```
    ulimit -Hn
    ```

   このコマンドの出力は`65536`になるはずです。

3. `xrpld`をもう一度起動します。

    ```
    systemctl start xrpld
    ```

4. それでも`xrpld`が起動しない場合は、`/etc/sysctl.conf`を開き、以下のカーネルレベル設定を付加します。

    ```
    fs.file-max = 65536
    ```


## /etc/xrpld/xrpld.cfgを開くことができない

`xrpld`が起動時にクラッシュし、以下のようなエラーが出力される場合は、`xrpld`が構成ファイルを読み取ることができません。

```text
Loading: "/etc/xrpld/xrpld.cfg"
Failed to read '"/etc/xrpld/xrpld.cfg"'.2: No such file or directory
2026-Dec-11 21:24:49.310896112 UTC JobQueue:NFO Using 4  threads
terminate called after throwing an instance of 'std::runtime_error'
  what():  Missing [node_db] entry in configuration file
Aborted (core dumped)
```

考えられる解決策:

- 構成ファイル（デフォルトのロケーションは`/etc/xrpld/xrpld.cfg`）が存在しており、`xrpld`プロセスを実行するユーザ（通常は`xrpld`）にこのファイルの読み取り権限があることを確認します。

- `xrpld`ユーザが読み取ることができる構成ファイルを`$HOME/.config/xrpld/xrpld.cfg`に作成します（`$HOME`は`xrpld`ユーザのホームディレクトリを指しています）。

    {% admonition type="success" name="ヒント" %}`xrpld`リポジトリには、パケージのインストール時にデフォルトの構成として提供される{% source-link name="xrpld.cfgサンプルファイル" path="cfg/xrpld-example.cfg" /%}が含まれています。このファイルがない場合は、上記のリンク先からコピーできます。{% /admonition %}

- `--conf`[コマンドラインオプション](../commandline-usage.md)を使用して、使用する構成ファイルのパスを指定します。

## バリデータファイルを開くことができない

`xrpld`が起動時にクラッシュし、以下のようなエラーが出力される場合は、`xrpld`はプライマリ構成ファイルを読み取ることはできても、この構成ファイルに指定されている別のバリデータ構成ファイル（通常は`validators.txt`）を読み取ることができません。

```text
Loading: "/home/xrpld/.config/xrpld/xrpld.cfg"
terminate called after throwing an instance of 'std::runtime_error'
  what():  The file specified in [validators_file] does not exist: /home/xrpld/.config/xrpld/validators.txt
Aborted (core dumped)
```

考えられる解決策:

- `validators.txt`ファイルが存在し、`xrpld`ユーザにこのファイルの読み取り権限があることを確認します。

    {% admonition type="success" name="ヒント" %}`xrpld`リポジトリには、パケージのインストール時にデフォルトの構成として提供される{% source-link name="validators.txtサンプルファイル" path="cfg/validators-example.txt" /%}が含まれています。このファイルがない場合は、上記のリンク先からコピーできます。{% /admonition %}

- `xrpld.cfg`ファイルを編集し、`[validators_file]`設定を変更して、`validators.txt`ファイル（またはこれに相当するファイル）の正しいパスを指定します。ファイル名の前後に余分な空白があるかどうかを確認します。

- `xrpld.cfg`ファイルを編集し、`[validators_file]`設定を削除します。バリデータ設定を`xrpld.cfg`ファイルに直接追加します。例:

    ```
    [validator_list_sites]
    https://vl.ripple.com

    [validator_list_keys]
    ED2677ABFFD1B33AC6FBC3062B71F1E8397C1505E1C42C64D11AD1B28FF73F4734
    ```


## データベースパスを作成できない

`xrpld`が起動時にクラッシュし、以下のようなエラーが出力される場合は、その構成ファイルの`[database_path]`への書き込み権限がサーバにありません。

```text
Loading: "/home/xrpld/.config/xrpld/xrpld.cfg"
terminate called after throwing an instance of 'std::runtime_error'
  what():  Can not create /var/lib/xrpld/db
Aborted (core dumped)
```

構成ファイルのパス（`/home/xrpld/.config/xrpld/xrpld.cfg`）とデータベースのパス（`/var/lib/xrpld/db`）は、システムによっては異なる可能性があります。

考えられる解決策:

- エラーメッセージに出力されているデータベースパスへの書き込み権限を持つ別のユーザとして`xrpld`を実行します。

- `xrpld.cfg`ファイルを編集し、`[database_path]`設定を変更して、`xrpld`ユーザに書き込み権限があるパスを使用します。

- `xrpld`ユーザに対し、設定されているデータベースパスへの書き込み権限を付与します。


## 状態DBエラー

`xrpld`サーバの状態データベースが破損している場合に、以下のエラーが発生する可能性があります。これは、予期しないシャットダウンが行われた場合、またはデータベースのタイプをRocksDBからNuDBに変更したが構成ファイルの`path`設定と`[database_path]`設定を変更しなかった場合に発生する可能性があります。

```text
2026-Dec-11 21:23:25.864637182 UTC SHAMapStore:ERR state db error:
  writableDbExists false archiveDbExists false
  writableDb '/var/lib/xrpld/db/nudb/rippledb.eeb1ccff9002cdc5' archiveDb '/var/lib/xrpld/db/nudb/rippledb.01ce8fa7635d9b0e

The existing data is in a corrupted state.
To resume operation, remove the files matching /var/lib/xrpld/db/state* and contents of the directory /var/lib/xrpld/db/nudb
Optionally, you can move those files to another
location if you wish to analyze or back up the data.
However, there is no guarantee that the data in its
existing form is usable.
terminate called after throwing an instance of 'std::runtime_error'
  what():  state db error
```

この問題を修正する最も簡単な方法は、データベース全体を削除することです。あるいは、データベースを任意の場所にバックアップすることもできます。例:

```sh
mv /var/lib/xrpld/db /var/lib/xrpld/db-bak
```

あるいは、データベースが必要ではないことが判明している場合は以下のようにします。

```sh
rm -r /var/lib/xrpld/db
```

{% admonition type="success" name="ヒント" %}一般に`xrpld`データベースは安全に削除できます。これは、個々のサーバはXRP Ledgerネットワーク内の他のサーバからレジャー履歴を再ダウンロードできるためです。{% /admonition %}

あるいは、構成ファイルでデータベースのパスを変更できます。例:

```
[node_db]
type=NuDB
path=/var/lib/xrpld/custom_nudb_path

[database_path]
/var/lib/xrpld/custom_sqlite_db_path
```


## オンライン削除の値がレジャー履歴の値よりも少ない

以下のようなエラーメッセージが出力される場合、`xrpld.cfg`ファイルの`[ledger_history]`と`online_delete`に矛盾する値が指定されています。

```text
terminate called after throwing an instance of 'std::runtime_error'
  what():  online_delete must not be less than ledger_history (currently 3000)
```

`[ledger_history]`設定は、サーバが埋め戻す履歴のレジャー数を表します。`online_delete`フィールド（`[node_db]`スタンザ）は、古い履歴を削除するときに維持する履歴のレジャー数を示します。サーバがダウンロードしようとしている履歴レジャーを削除しないようにするため、`online_delete`の値は`[ledger_history]`以上でなければなりません。

この問題を修正するには、`xrpld.cfg`ファイルを編集し、`[ledger_history]`オプションまたは`online_delete`オプションのいずれかを変更または削除します。（`[ledger_history]`を省略すると、デフォルトの256レジャーバージョンに設定されるので、`online_delete`を残して指定する場合は256よりも大きな値にする必要があります。`online_delete`を省略すると、古いレジャーバージョンの自動削除が無効になります。）


## node_sizeの値が正しくない

以下のようなエラーが出力される場合は、`xrpld.cfg`ファイルの`node_size`設定の値が誤っています。

```text
terminate called after throwing an instance of 'beast::BadLexicalCast'
  what():  std::bad_cast
```

`node_size`フィールドの有効なパラメーターは`tiny`、`small`、`medium`、`large`、`huge`です。詳細は、[ノードサイズ](../prerequisites/capacity-planning.md#ノードサイズ)をご覧ください。



## 関連項目

- **コンセプト:**
    - [`xrpld`サーバ](../../concepts/networks-and-servers/index.md)
    - [技術に関するよくある質問](/about/faq.md)
- **チュートリアル:**
    - [ログメッセージについて](understanding-log-messages.md)
    - [容量の計画](../prerequisites/capacity-planning.md)
- **リファレンス:**
    - [xrpld APIリファレンス](../../references/http-websocket-apis/index.md)
      - [`xrpld`コマンドラインの使用](../commandline-usage.md)
      - [server_infoメソッド][]

{% raw-partial file="/@l10n/ja/docs/_snippets/common-links.md" /%}
