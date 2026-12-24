---
html: understanding-log-messages.html
parent: troubleshoot-the-xrpld-server.html
seo:
    description: デバッグログの警告メッセージとエラーメッセージを解釈して対応します。
labels:
  - コアサーバ
---
# ログメッセージについて

以下のセクションでは、[`xrpld`サーバ](../../concepts/networks-and-servers/index.md)のデバッグログに出力される最も一般的なログメッセージタイプとその解釈を説明します。

これは、`xrpld`の[問題を診断する](diagnosing-problems.md)上で重要なステップです。

## クラッシュ

ログに記録されたランタイムエラーのメッセージは、サーバがクラッシュしたことを示している可能性があります。このようなメッセージは通常、以下の例に示すいずれかのメッセージで始まります。

```
Throw<std::runtime_error>
```

```
terminate called after throwing an instance of 'std::runtime_error'
```

サーバが起動時に常にクラッシュする場合は、[サーバが起動しない](server-wont-start.md)で考えられる原因をご覧ください。

サーバが稼働中にランダムにクラッシュする場合、または特定のコマンドを実行するとクラッシュする場合は、`xrpld`が最新バージョンに[更新](../installation/index.md)されていることを確認してください。最新バージョンに更新済で、サーバがクラッシュする場合は、以下の点を確認してください。

- サーバのメモリーが不足していませんか。一部のシステムでは、OOM（Out Of Memory）Killerやその他の監視プロセスによって`xrpld`が終了されることがあります。
- サーバが共有環境で稼働している場合、他のユーザや管理者によってマシンまたはサービスが再起動されますか。たとえば、一部のホステッドプロバイダーは、長期にわたって共有マシンのリソースを大量に消費するサービスを自動的に終了します。
- サーバは`xrpld`を実行するための[最小要件](../prerequisites/system-requirements/index.md)を満たしていますか。[本番環境サーバに関する推奨事項](../prerequisites/system-requirements/stock-node.md#recommended-specifications)を適用していますか。

上記のいずれにも該当しない場合は、その問題をセキュリティ上重要なバグとしてRippleに報告してください。Rippleでクラッシュを再現できる場合は、報奨を受領できる可能性があります。詳細は<https://ripple.com/bug-bounty/>をご覧ください。


## Already validated sequence at or past

以下のようなログメッセージが出力される場合は、サーバが異なるレジャーインデックスの検証を順不同で受信しています。

```text
2018-Aug-28 22:55:58.316094260 Validations:WRN Val for 2137ACEFC0D137EFA1D84C2524A39032802E4B74F93C130A289CD87C9C565011 trusted/full from nHUeUNSn3zce2xQZWNghQvd9WRH6FWEnCBKYVJu2vAizMxnXegfJ signing key n9KcRZYHLU9rhGVwB9e4wEMYsxXvUfgFxtmX25pc1QPNgweqzQf5 already validated sequence at or past 12133663 src=1
```

この種類のメッセージが時折発生しても通常は問題ありません。この種類のメッセージが同じ送信バリデータで頻繁に発生する場合は、以下のような問題がある可能性があります（可能性の高いものから順に示しています）。

- メッセージを書き込むサーバにネットワークの問題がある。
- メッセージに表示されているバリデータにネットワークの問題がある。
- メッセージに表示されているバリデータが悪意のある振る舞いをしている。


## Connection reset by peer

以下のメッセージは、ピア`xrpld`サーバによって接続が閉じられたことを示します。

```text
2018-Aug-28 22:55:41.738765510 Peer:WRN [012] onReadMessage: Connection reset by peer
```

ピアツーピアネットワークで接続が時折失われることは、特に異常な動作ではありません。**この種類のメッセージが時折発生しても問題ではありません。**

このようなメッセージが同時に大量に出力される場合は、以下のような問題がある可能性があります。

- 1つ以上の特定のピアへのインターネット接続が切断されている。
- サーバからのリクエストでピアに過剰な負担がかかり、ピアがサーバをドロップした。


## InboundLedger 11 timeouts for ledger

```text
InboundLedger:WRN 11 timeouts for ledger 8265938
```

これは、サーバがそのピアに対して特定のレジャーデータをリクエストする際に問題が発生していることを示しています。

これは厳密には問題ではありませんが、レジャー履歴を迅速に取得したい場合は、`[ips_fixed]`構成スタンザを追加または編集してからサーバを再起動することで、すべての履歴が記録されたピアに接続するように`xrpld`を構成できます。たとえば、すべての履歴が記録されたRippleのサーバに常に接続するには、以下のようにします。

```
[ips_fixed]
s2.ripple.com 51235
```


## InboundLedger Want hash

以下のようなログメッセージは、サーバが他のサーバにレジャーデータをリクエストしていることを示しています。

```text
InboundLedger:WRN Want: 5AE53B5E39E6388DBACD0959E5F5A0FCAF0E0DCBA45D9AB15120E8CDD21E019B
```

これは、サーバの同期中、埋め戻し中は正常です。


## LoadMonitor:WRN Job

以下のようなメッセージは、機能の実行に時間がかかっている場合（この例では11秒以上）に出力されます。

```text
2018-Aug-28 22:56:36.180827973 LoadMonitor:WRN Job: gotFetchPack run: 11566ms wait: 0ms
```

以下のようなメッセージは、ジョブの実行待機に時間がかかっている場合（この例でも11秒以上）に出力されます。

```text
2018-Aug-28 22:56:36.180970431 LoadMonitor:WRN Job: processLedgerData run: 0ms wait: 11566ms
2018-Aug-28 22:56:36.181053831 LoadMonitor:WRN Job: AcquisitionDone run: 0ms wait: 11566ms
2018-Aug-28 22:56:36.181110594 LoadMonitor:WRN Job: processLedgerData run: 0ms wait: 11566ms
2018-Aug-28 22:56:36.181169931 LoadMonitor:WRN Job: AcquisitionDone run: 0ms wait: 11566ms
```

ジョブの実行に時間がかかり、そのジョブの完了を他のジョブが待っている場合に、この2種類のメッセージが同時に出力されることがよくあります。

サーバ起動後の**最初の数分間**にこの種類のメッセージがいくつか発生することは**特に異常な動作ではありません**。

サーバの起動後5分以上にわたってこれらのメッセージが継続する場合、特に`run`時間が1000msを大きく上回る場合は、**サーバに十分なリソース（ディスクI/O、RAM、CPUなど）がない**可能性があります。この原因として、使用しているハードウェアの性能が不十分であること、または同じハードウェアで実行されている他のプロセスがリソースをめぐって`xrpld`と競合していることが考えられます。（`xrpld`とリソースをめぐって競合する可能性のある他のプロセスの例としては、スケジュール済みバックアップ、ウィルススキャナー、定期的なデータベースクリーナーなどがあります。）

考えられるもう1つの原因として、回転型ハードディスクでNuDBの使用を試みていることが挙げられます。NuDBはソリッドステートドライブ（SSD）でのみ使用してください。`xrpld`のデータベースには常にSSDストレージの使用が推奨されますが、RocksDBを使用する回転型ディスクで`xrpld`を正常に稼働できる _可能性があります_ 。回転型ディスクを使用している場合は、`[node_db]`がRocksDBを使用するように設定されていることを確認してください。例:

```
[node_db]
type=RocksDB
# ... more config omitted
```


## Potential Censorship

XRP Ledgerが取引検閲の可能性を検出すると、以下のようなログメッセージが出力されます。ログメッセージと取引検閲検出機能の詳細は、[取引検閲の検知](../../concepts/networks-and-servers/transaction-censorship-detection.md)をご覧ください。

**警告メッセージ**

```text
LedgerConsensus:WRN Potential Censorship: Eligible tx E08D6E9754025BA2534A78707605E0601F03ACE063687A0CA1BDDACFCD1698C7, which we are tracking since ledger 18851530 has not been included as of ledger 18851545.
```

**エラーメッセージ**

```text
LedgerConsensus:ERR Potential Censorship: Eligible tx E08D6E9754025BA2534A78707605E0601F03ACE063687A0CA1BDDACFCD1698C7, which we are tracking since ledger 18851530 has not been included as of ledger 18851605. Additional warnings suppressed.
```



## rotating validatedSeq

次のログは、[オンライン削除](../configuration/data-retention/online-deletion.md)が始まったことを示します。警告レベル（`WRN`）で記録されますが、このメッセージ自体は異常を意味しません。

```text
SHAMapStore:WRN rotating  validatedSeq 54635511 lastRotated 54635255 deleteInterval 256 canDelete_ 4294967295 state full age 4s. Complete ledgers: 54635000-54635511
```

検索するには、`grep -E "rotating +validatedSeq|finished rotation" /var/log/xrpld/debug.log`を実行します（「rotating」の後にはスペースが2つあります）。

各項目の直後に、その値が表示されます。

| 項目 | 意味 |
|---|---|
| `validatedSeq` | オンライン削除が始まった時点で検証済みのレジャーのインデックス。 |
| `lastRotated` | 古い読み取り専用データベースが保持するレジャー範囲の末尾のインデックス。オンライン削除では、このレジャーより前のレジャーが削除されます。 |
| `deleteInterval` | オンライン削除後に保持するレジャーの数。`online_delete` で設定します。 |
| `canDelete_` | 指示による削除を使う場合に、サーバが削除してよい最新のレジャーのインデックス。指示による削除を使わない場合、この値は無視されます。 |

オンライン削除が完了すると、次のログが出ます。

```text
SHAMapStore:WRN finished rotation. validatedSeq: 54635511, lastRotated: 54635511. Complete ledgers: 54635300-54635511
```

完了ログの `validatedSeq` は開始ログの `validatedSeq` と同じで、完了ログの2つの値は等しくなります。次の実行では、この値が `lastRotated` になります。

削除中にサーバが同期を失うと、サーバは待機して再試行します。完了できるまでの間は、`Waiting 2000ms for node to stabilize` のようなログが記録されます（以前のバージョンでは `Not deleting` と記録されていました）。

可能な限り、`rotating` のログが出てから `finished rotation` のログが出るまでの間は、サーバを停止しないでください。この間に再起動した後、長時間同期できなくなった事例が1件報告されています（XRPLF/rippled [#8518](https://github.com/XRPLF/rippled/issues/8518)、未解決）。

## Unable to determine hash of ancestor

以下のようなログメッセージは、サーバがピアからの検証メッセージを認識するけれども、サーバが基盤としている親レジャーバージョンを認識しない場合に発生します。これは、サーバがネットワークの他の部分と同期していない場合に発生することがあります。

```text
2018-Aug-28 22:56:22.256065549 Validations:WRN Unable to determine hash of ancestor seq=3 from ledger hash=00B1E512EF558F2FD9A0A6C263B3D922297F26A55AEB56A009341A22895B516E seq=12133675
```

{% partial file="/@l10n/ja/docs/_snippets/unsynced_warning_logs.md" /%}



## View of consensus changed during open

以下のようなログメッセージが出力される場合は、サーバがネットワークの他の部分と同期していません。

```text
2018-Aug-28 22:56:22.368460130 LedgerConsensus:WRN View of consensus changed during open status=open,  mode=proposing
2018-Aug-28 22:56:22.368468202 LedgerConsensus:WRN 96A8DF9ECF5E9D087BAE9DDDE38C197D3C1C6FB842C7BB770F8929E56CC71661 to 00B1E512EF558F2FD9A0A6C263B3D922297F26A55AEB56A009341A22895B516E
2018-Aug-28 22:56:22.368499966 LedgerConsensus:WRN {"accepted":true,"account_hash":"89A821400087101F1BF2D2B912C6A9F2788CC715590E8FA5710F2D10BF5E3C03","close_flags":0,"close_time":588812130,"close_time_human":"2018-Aug-28 22:55:30.000000000","close_time_resolution":30,"closed":true,"hash":"96A8DF9ECF5E9D087BAE9DDDE38C197D3C1C6FB842C7BB770F8929E56CC71661","ledger_hash":"96A8DF9ECF5E9D087BAE9DDDE38C197D3C1C6FB842C7BB770F8929E56CC71661","ledger_index":"3","parent_close_time":588812070,"parent_hash":"5F5CB224644F080BC8E1CC10E126D62E9D7F9BE1C64AD0565881E99E3F64688A","seqNum":"3","totalCoins":"100000000000000000","total_coins":"100000000000000000","transaction_hash":"0000000000000000000000000000000000000000000000000000000000000000"}
```

{% partial file="/@l10n/ja/docs/_snippets/unsynced_warning_logs.md" /%}



## We are not running on the consensus ledger

```text
NetworkOPs:WRN We are not running on the consensus ledger
```

{% partial file="/@l10n/ja/docs/_snippets/unsynced_warning_logs.md" /%}



## 関連項目

- **コンセプト:**
    - [`xrpld`サーバ](../../concepts/networks-and-servers/index.md)
    - [技術に関するよくある質問](/about/faq.md)
- **チュートリアル:**
    - [問題の診断](diagnosing-problems.md)
    - [容量の計画](../prerequisites/capacity-planning.md)
- **リファレンス:**
    - [xrpld APIリファレンス](../../references/http-websocket-apis/index.md)
      - [`xrpld`コマンドラインの使用](../commandline-usage.md)
      - [server_infoメソッド][]

{% raw-partial file="/@l10n/ja/docs/_snippets/common-links.md" /%}
