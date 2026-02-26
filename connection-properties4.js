class Connection {

    constructor(parameters) {

        this.port = parameters.port;
        this.host = parameters.host;
        this.ssl = parameters.ssl;
    }
}

const LOCAL_ALPHA_CONNECTION = new Connection({
    port: 4245,
    host: 'localhost',
    ssl: false
});
const LOCAL_BETA_CONNECTION = new Connection({
    port: 4246,
    host: 'localhost',
    ssl: false
});
const DEV_ALPHA_CONNECTION = new Connection({
    port: 443,
    host: 'dev-dominion-alpha.dominion.games',
    ssl: true
});
const DEV_BETA_CONNECTION = new Connection({
    port: 443,
    host: 'dev-dominion-beta.dominion.games',
    ssl: true
});
const PROD_ALPHA_CONNECTION = new Connection({
    port: 443,
    host: 'prod-dominion-alpha.dominion.games',
    ssl: true
});
const PROD_BETA_CONNECTION = new Connection({
    port: 443,
    host: 'prod-dominion-beta.dominion.games',
    ssl: true
});
const ACCEPTANCE_ALPHA_CONNECTION = new Connection({
    port: 443,
    host: 'acceptance-dominion-alpha.dominion.games',
    ssl: true
});
const ACCEPTANCE_BETA_CONNECTION = new Connection({
    port: 443,
    host: 'acceptance-dominion-beta.dominion.games',
    ssl: true
});

let USED_ALPHA_CONNECTION = PROD_ALPHA_CONNECTION;
let USED_BETA_CONNECTION = PROD_BETA_CONNECTION;