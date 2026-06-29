const verifyCertificate = artifacts.require('VerifyContract');

module.exports = function (deployer) {
    deployer.deploy(verifyCertificate)
};