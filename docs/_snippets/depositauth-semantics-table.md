<table class="depauth">
<thead>
  <tr>
    <th>&nbsp;</th>
    <th colspan="2" class="depauth-status">DepositAuth Disabled</th>
    <th class="depauth-spacer">&nbsp;</th>
    <th colspan="2" class="depauth-status">DepositAuth Enabled</th>
  </tr>
  <tr>
    <th>Transaction Type</th>
    <th>Sent by Destination</th> <th>Sent by Others</th>
    <th class="depauth-spacer">&nbsp;</th>
    <th>Sent by Destination</th> <th>Sent by Others</th> <th>Sent by Preauthorized Others</th>
  </tr>
</thead>
<tbody>
  <tr>
    <td class="depauth-txtype">AccountDelete</td>
    <td class="depauth-na">N/A</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-na">N/A</td>
    <td class="depauth-no">No Permission</td>
    <td class="depauth-ok">OK</td>
  </tr>
  <tr>
    <td class="depauth-txtype">AccountSet</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">AMMBid</td>
    <td class="depauth-maybe" colspan="6">Can refund LP Tokens to the previous auction slot holder</td>
  </tr>
  <tr>
    <td class="depauth-txtype">AMMClawback</td>
    <td class="depauth-maybe" colspan="6">Can return the other asset in the pool to the holder</td>
  </tr>
  <tr>
    <td class="depauth-txtype">AMMCreate</td>
    <td class="depauth-maybe" colspan="6">Can only send money to the sender of the transaction</td>
  </tr>
  <tr>
    <td class="depauth-txtype">AMMDelete</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">AMMDeposit</td>
    <td class="depauth-maybe" colspan="6">Can only send money to the sender of the transaction</td>
  </tr>
  <tr>
    <td class="depauth-txtype">AMMVote</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">AMMWithdraw</td>
    <td class="depauth-maybe" colspan="6">Can only send money to the sender of the transaction</td>
  </tr>
  <tr>
    <td class="depauth-txtype">Batch</td>
    <td class="depauth-maybe" colspan="6">Depends on the inner transactions</td>
  </tr>
  <tr>
    <td class="depauth-txtype">CheckCancel</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">CheckCash</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-no">No Permission</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-no">No Permission</td>
    <td class="depauth-no">No Permission</td>
  </tr>
  <tr>
    <td class="depauth-txtype">CheckCreate</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">Clawback</td>
    <td colspan="6" class="depauth-na">(This transaction type can only debit tokens, not credit them.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">ConfidentialMPT<wbr>Clawback</td>
    <td colspan="6" class="depauth-na">(This transaction type can only debit tokens, not credit them.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">ConfidentialMPT<wbr>Convert</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">ConfidentialMPTConvert<wbr>Back</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">ConfidentialMPTMerge<wbr>Inbox</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">ConfidentialMPTSend</td>
    <td class="depauth-na">N/A</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-na">N/A</td>
    <td class="depauth-no">No Permission</td>
    <td class="depauth-ok">OK</td>
  </tr>
  <tr>
    <td class="depauth-txtype">CredentialAccept</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">CredentialCreate</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">CredentialDelete</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">DelegateSet</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">DepositPreauth</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">DIDDelete</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">DIDSet</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">EscrowCancel</td>
    <td class="depauth-maybe" colspan="6">Can return XRP or tokens from an expired escrow</td>
  </tr>
  <tr>
    <td class="depauth-txtype">EscrowCreate</td>
    <td colspan="6" class="depauth-na">(This transaction type can only debit XRP or tokens, not credit them.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">EscrowFinish</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-no">No Permission</td>
    <td class="depauth-ok">OK</td>
  </tr>
  <tr>
    <td class="depauth-txtype">LedgerStateFix</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">LoanBrokerCover<wbr>Clawback</td>
    <td colspan="6" class="depauth-na">(This transaction type can only debit tokens, not credit them.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">LoanBrokerCover<wbr>Deposit</td>
    <td colspan="6" class="depauth-na">(This transaction type can only debit XRP or tokens, not credit them.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">LoanBrokerCover<wbr>Withdraw</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-no">No Permission</td>
    <td class="depauth-ok">OK</td>
  </tr>
  <tr>
    <td class="depauth-txtype">LoanBrokerDelete</td>
    <td class="depauth-maybe" colspan="6">Can only send money to the sender of the transaction</td>
  </tr>
  <tr>
    <td class="depauth-txtype">LoanBrokerSet</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">LoanDelete</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">LoanManage</td>
    <td colspan="6" class="depauth-na">(This transaction type can only move money from a loan broker to its vault.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">LoanPay</td>
    <td class="depauth-maybe" colspan="6">Can pay fees to the owner of the loan broker</td>
  </tr>
  <tr>
    <td class="depauth-txtype">LoanSet</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-maybe">Only if account also signed</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-maybe">Only if account also signed</td>
    <td class="depauth-maybe">Only if account also signed</td>
  </tr>
  <tr>
    <td class="depauth-txtype">MPTokenAuthorize</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">MPTokenIssuance<wbr>Create</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">MPTokenIssuance<wbr>Destroy</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">MPTokenIssuanceSet</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">NFTokenAcceptOffer</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-maybe">Only if account created the matching sell offer or receives the transfer fee</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-maybe">Only if account created the matching sell offer or receives the transfer fee</td>
    <td class="depauth-maybe">Only if account created the matching sell offer or receives the transfer fee</td>
  </tr>
  <tr>
    <td class="depauth-txtype">NFTokenBurn</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">NFTokenCancelOffer</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">NFTokenCreateOffer</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">NFTokenMint</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">NFTokenModify</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">OfferCancel</td>
    <td colspan="6" class="depauth-na">This transaction type never sends money.</td>
  </tr>
  <tr>
    <td class="depauth-txtype">OfferCreate</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-maybe">Only if account previously created a matching offer</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-maybe">Only if account previously created a matching offer</td>
    <td class="depauth-maybe">Only if account previously created a matching offer</td>
  </tr>
  <tr>
    <td class="depauth-txtype">OracleDelete</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">OracleSet</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">Payment <div class="depauth-subtype">(If account has more than the minimum XRP reserve, enables No Ripple on all trust lines, and places no offers)</div></td>
    <td class="depauth-maybe">Cross-currency only</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-maybe">Cross-currency only <sup>1</sup></td>
    <td class="depauth-no">No Permission</td>
    <td class="depauth-ok">OK</td>
  </tr>
  <tr>
    <td class="depauth-txtype">Payment <div class="depauth-subtype">(If account XRP balance is below the minimum XRP reserve)</div></td>
    <td class="depauth-maybe">Cross-currency only</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-maybe">Cross-currency only <sup>1</sup></td>
    <td class="depauth-maybe">XRP payments up to the minimum reserve</td>
    <td class="depauth-ok">OK</td>
  </tr>
  <tr>
    <td class="depauth-txtype">Payment <div class="depauth-subtype">(If account has any trust lines with No Ripple disabled)</div></td>
    <td class="depauth-maybe">Cross-currency only</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-maybe">Cross-currency only <sup>1</sup></td>
    <td class="depauth-maybe">Balance changes from rippling</td>
    <td class="depauth-ok">OK</td>
  </tr>
  <tr>
    <td class="depauth-txtype">Payment <div class="depauth-subtype">(If account has placed offers)</div></td>
    <td class="depauth-maybe">Cross-currency only</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-maybe">Cross-currency only <sup>1</sup></td>
    <td class="depauth-maybe">Balance changes from executing offers</td>
    <td class="depauth-ok">OK</td>
  </tr>
  <tr>
    <td class="depauth-txtype">PaymentChannelClaim</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-no">No Permission</td>
    <td class="depauth-ok">OK</td>
  </tr>
  <tr>
    <td class="depauth-txtype">PaymentChannelCreate</td>
    <td colspan="6" class="depauth-na">(This transaction type can only debit XRP, not credit it.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">PaymentChannelFund</td>
    <td class="depauth-maybe" colspan="6">Can return XRP when closing a channel created by self</td>
  </tr>
  <tr>
    <td class="depauth-txtype">PermissionedDomain<wbr>Delete</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">PermissionedDomain<wbr>Set</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">SetRegularKey</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">SignerListSet</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">SponsorshipSet</td>
    <td class="depauth-maybe" colspan="6">Can return unused XRP to the sponsor</td>
  </tr>
  <tr>
    <td class="depauth-txtype">SponsorshipTransfer</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">TicketCreate</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">TrustSet</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">VaultClawback</td>
    <td colspan="6" class="depauth-na">(This transaction type can only debit tokens, not credit them.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">VaultCreate</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">VaultDelete</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">VaultDeposit</td>
    <td class="depauth-maybe" colspan="6">Can only send money to the sender of the transaction</td>
  </tr>
  <tr>
    <td class="depauth-txtype">VaultSet</td>
    <td colspan="6" class="depauth-na">(This transaction type never sends money.)</td>
  </tr>
  <tr>
    <td class="depauth-txtype">VaultWithdraw</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-spacer">&nbsp;</td>
    <td class="depauth-ok">OK</td>
    <td class="depauth-no">No Permission</td>
    <td class="depauth-ok">OK</td>
  </tr>
</table>

<p class="depauth-subtype"><sup>1</sup>: The DepositPreauth amendment fixes a bug in DepositAuth which causes cross-currency payments to oneself to fail if the account requires deposit authorization. If the DepositPreauth amendment is not enabled, these cases result in "No Permission" instead.</p>

<style type="text/css">
.depauth-txtype {
  font-weight: bold;
}
.depauth-status {
  text-align: center;
}
.depauth-na {
  background-color: var(--gray-dark);
  color: var(--white);
}
.depauth-ok {
  background-color: var(--success);
  color: black;
}
.depauth-no {
  background-color: var(--danger);
  color: black;
}
.depauth-maybe {
  background-color: var(--warning);
  color: black;
}
.depauth-subtype {
  font-weight: normal;
  font-size: 8pt;
}
.depauth-spacer {
  background-color: var(--secondary);
  padding: 2px !important;
  font-size: 2px;
  border: 1px solid var(--secondary);
}
</style>
