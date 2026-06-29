import { ethers, BrowserProvider } from 'ethers';

let provider, signer, contract;
const contractAddress = '0x4b4A287C495F91cD4671f8c4FdB3E0DaA5Af8c9c'

async function loadWallet() {
    if (!window.ethereum) {
        alert('Install Metamask');
        return;
    };

    await window.ethereum.request({
        method: "eth_requestAccounts"
    })

    provider = new BrowserProvider(window.ethereum);
    signer = await provider.getSigner();

    const artifacts = await fetch('../build/contracts/VerifyContract.json')
        .then(res => res.json());

    contract = new ethers.Contract(
        contractAddress, artifacts.abi, signer
    )

}
window.addEventListener("load", async () => {
    await loadWallet();
});

const verifyBtn = document.getElementById("verify-btn");
const issueBtn = document.getElementById("issue-btn");

if (verifyBtn) {
    verifyBtn.addEventListener("click", checkVerification);
}

if (issueBtn) {
    issueBtn.addEventListener("click", issueCertificate);
}


async function checkVerification() {
    const id = document.getElementById("verify-id").value;
    const verifyDtl = document.getElementById("verify-dtl");

    try {
        const certificate = await contract.verifyCertificate(id);

        if (certificate.uuid !== 0n) {
            verifyDtl.innerHTML = `
                <h2>${certificate.studentName}</h2>
                <p>Course: ${certificate.courseName}</p>
                <p>Certificate ID: ${certificate.uuid}</p>
                <p class="text-green-600">Verified ✓</p>
            `;
        } else {
            verifyDtl.innerHTML = `
                <p>No certificate found with ID: ${id}</p>
            `;
        }
    } catch (error) {
        verifyDtl.innerHTML = `
            <p class="text-red-600">
                ${error.reason || error.shortMessage || "Verification failed."}
            </p>`;
    }
}

async function issueCertificate() {
    const studentName = document.getElementById('student-name').value;
    const courseName = document.getElementById('course-name').value;
    const id = Date.now();

    const verifyDtl = document.getElementById('verify-dtl');

    try {
        const tx = await contract.issueCertificate(studentName, id, courseName);
        await tx.wait();

        verifyDtl.innerHTML = `
        <div class="my-10 mx-2 md:mx-6 bg-gray-100 p-6 rounded-lg">
            <p>The certificate has been successfully issued to <strong>${studentName}</strong> for the course <strong>${courseName}</strong>.</p>
            <p>Certificate ID: <strong>${id}</strong></p>
            <p>Please save this ID for future verification.</p>
        </div>`;
    } catch (error) {
        verifyDtl.innerHTML = `
        <div class="my-10 mx-2 md:mx-6 bg-red-100 text-red-700 p-6 rounded-lg">
            <p><strong>Failed to issue certificate.</strong></p>
            <p>${error.reason || error.shortMessage || error.message}</p>
        </div>`;

        console.error(error);
    }
}