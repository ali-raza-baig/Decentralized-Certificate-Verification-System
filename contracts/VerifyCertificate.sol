// SPDX-License-Identifier: MIT
pragma solidity 0.8.18;

contract VerifyContract {
    address owner;
    constructor() {
        owner = msg.sender;
    }
    struct certificate {
        string studentName;
        uint uuid;
        string courseName;
    }

    event IssueCertificate(uint uuid, string name, address issuer);

    mapping(uint => certificate) public certificates;

    function issueCertificate(
        string memory _studentName,
        uint _uuid,
        string memory _courseName
    ) public {
        require(owner == msg.sender, "Only Owner can add certificates");
        require(certificates[_uuid].uuid == 0, "Certificate id already exist");
        certificates[_uuid] = certificate({
            studentName: _studentName,
            courseName: _courseName,
            uuid: _uuid
        });

        emit IssueCertificate(_uuid, _studentName, msg.sender);
    }

function verifyCertificate(
    uint _uuid
) external view returns (certificate memory) {
    return certificates[_uuid];
}
}
