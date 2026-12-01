// IMPORTANT: This script resets one side of a trust line to the default state
// and BURNS any tokens left on it by sending them back to the issuer. It uses
// test accounts on the XRP Ledger Testnet.
import xrpl from 'xrpl'
import fs from 'fs'
import { execSync } from 'child_process'

// Connect to the network ----------------------
const client = new xrpl.Client('wss://s.altnet.rippletest.net:51233')
await client.connect()

// This step checks for the necessary setup data to run the tutorial.
// If missing, deleteTrustLineSetup.js will generate the data.
if (!fs.existsSync('deleteTrustLineSetup.json')) {
  console.log('\n=== Tutorial data is missing. Running setup script... ===\n')
  execSync('node deleteTrustLineSetup.js', { stdio: 'inherit' })
}

// Load the holder account and the trust line to delete.
const setupData = JSON.parse(
  fs.readFileSync('deleteTrustLineSetup.json', 'utf8')
)

// You can replace these values with your own
const holder = xrpl.Wallet.fromSeed(setupData.holder.seed)
const issuer = setupData.issuer.address
const currency = setupData.currency

console.log(`\nHolder address: ${holder.address}`)
console.log(`Token: ${currency} issued by ${issuer}`)

// Submit a transaction and stop if it fails
async function submit (tx) {
  xrpl.validate(tx)
  console.log(JSON.stringify(tx, null, 2))
  const response = await client.submitAndWait(tx, {
    wallet: holder,
    autofill: true
  })
  const resultCode = response.result.meta.TransactionResult
  console.log(`Result: ${resultCode}`)
  if (resultCode !== 'tesSUCCESS') {
    await client.disconnect()
    process.exit(1)
  }
}

// Check the Default Ripple setting ----------------------
console.log('\n=== Checking the Default Ripple setting ===\n')
const accountInfo = await client.request({
  command: 'account_info',
  account: holder.address,
  ledger_index: 'validated'
})
const defaultRipple = accountInfo.result.account_flags.defaultRipple
console.log(`Default Ripple enabled: ${defaultRipple}`)
console.log(`Owner count: ${accountInfo.result.account_data.OwnerCount}`)

// Look up the trust line ----------------------
console.log('\n=== Looking up the trust line ===\n')

async function getTrustLine () {
  // requestAll follows the marker to read every page of results
  const pages = await client.requestAll({
    command: 'account_lines',
    account: holder.address,
    peer: issuer,
    ledger_index: 'validated'
  })
  return pages
    .flatMap(page => page.result.lines)
    .find(line => line.currency === currency)
}

const trustLine = await getTrustLine()
if (!trustLine) {
  console.error('Error: No such trust line. It may already be deleted.')
  await client.disconnect()
  process.exit(1)
}
console.log(JSON.stringify(trustLine, null, 2))
if (trustLine.balance.startsWith('-')) {
  console.error('Error: The balance is negative, so you are the token issuer.')
  await client.disconnect()
  process.exit(1)
}

// Cancel Offers to buy the token ----------------------
console.log('\n=== Canceling Offers to buy the token ===\n')
const offerPages = await client.requestAll({
  command: 'account_offers',
  account: holder.address,
  ledger_index: 'validated'
})
const buyOffers = offerPages
  .flatMap(page => page.result.offers)
  .filter(offer => offer.taker_pays.currency === currency &&
    offer.taker_pays.issuer === issuer)

console.log(`Offers to cancel: ${buyOffers.length}`)
for (const offer of buyOffers) {
  await submit({
    TransactionType: 'OfferCancel',
    Account: holder.address,
    OfferSequence: offer.seq
  })
}

// Reset the trust line settings ----------------------
console.log('\n=== Resetting trust line settings ===\n')
const noRippleFlag = defaultRipple
  ? xrpl.TrustSetFlags.tfClearNoRipple
  : xrpl.TrustSetFlags.tfSetNoRipple

await submit({
  TransactionType: 'TrustSet',
  Account: holder.address,
  LimitAmount: { currency, issuer, value: '0' },
  QualityIn: 0,
  QualityOut: 0,
  Flags: noRippleFlag |
    xrpl.TrustSetFlags.tfClearFreeze |
    xrpl.TrustSetFlags.tfClearDeepFreeze
})

// Send the remaining balance to the issuer ----------------------
console.log('\n=== Sending the remaining balance to the issuer ===\n')
const resetLine = await getTrustLine()
if (resetLine && resetLine.balance !== '0') {
  // If the issuer requires destination tags, add a DestinationTag field.
  await submit({
    TransactionType: 'Payment',
    Account: holder.address,
    Destination: issuer,
    Amount: { currency, issuer, value: resetLine.balance }
  })
} else {
  console.log('The balance is already zero.')
}

// Confirm the result ----------------------
console.log('\n=== Confirming the result ===\n')
const finalLine = await getTrustLine()
const finalInfo = await client.request({
  command: 'account_info',
  account: holder.address,
  ledger_index: 'validated'
})
console.log(`Owner count: ${finalInfo.result.account_data.OwnerCount}`)
if (finalLine) {
  console.log('The trust line still exists:')
  console.log(JSON.stringify(finalLine, null, 2))
} else {
  console.log('The trust line has been deleted.')
}

await client.disconnect()
