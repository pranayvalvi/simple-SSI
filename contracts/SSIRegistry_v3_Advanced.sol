// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.20;

/**
 * @title SSIRegistry v3 - With Digital Signatures & IPFS
 * @notice Advanced SSI system with cryptographic signatures and off-chain storage
 * @dev Implements EIP-712 signatures and IPFS CID storage
 */
contract SSIRegistry {

    // ==================================================================================
    // ENUMS & STRUCTS
    // ==================================================================================

    enum Role { NONE, ISSUER, HOLDER, VERIFIER }

    struct DID {
        address owner;
        string publicKey;
        string didDocument;
        Role role;
        uint256 registeredAt;
        bool exists;
    }

    struct Schema {
        string name;
        string description;
        address issuer;
        uint256 createdAt;
        bool exists;
    }

    struct Credential {
        bytes32 schemaHash;
        address issuer;
        address holder;
        uint256 issuedAt;
        uint256 expiresAt;
        bool isRevoked;
        uint256 revokedAt;
        bool exists;
        string ipfsCID;           // NEW: IPFS content identifier
        bytes issuerSignature;    // NEW: EIP-712 signature
    }

    struct IssuerStats {
        uint256 totalIssued;
        uint256 totalRevoked;
        uint256 activeCredentials;
    }

    // EIP-712 Domain Separator
    bytes32 public DOMAIN_SEPARATOR;
    bytes32 public constant CREDENTIAL_TYPEHASH = keccak256(
        "Credential(address holder,bytes32 credentialHash,bytes32 schemaHash,uint256 issuedAt,uint256 expiresAt)"
    );

    // ==================================================================================
    // STATE VARIABLES
    // ==================================================================================

    mapping(address => DID) public dids;
    mapping(bytes32 => Schema) public schemas;
    mapping(bytes32 => Credential) public credentials;
    mapping(address => bytes32[]) public holderCredentials;
    mapping(address => bytes32[]) public issuerCredentials;
    mapping(bytes32 => bytes32[]) public schemaCredentials;
    mapping(address => IssuerStats) public issuerStats;

    // NEW: Map IPFS CID to credential hash for reverse lookup
    mapping(string => bytes32) public ipfsCIDToCredential;

    // ==================================================================================
    // EVENTS
    // ==================================================================================

    event DIDRegistered(address indexed owner, Role role, string publicKey);
    event DIDRoleUpdated(address indexed owner, Role oldRole, Role newRole);
    event SchemaRegistered(bytes32 indexed schemaHash, address indexed issuer, string name);
    event CredentialIssued(bytes32 indexed credentialHash, address indexed issuer, address indexed holder, string ipfsCID);
    event CredentialRevoked(bytes32 indexed credentialHash, address indexed issuer, uint256 revokedAt);
    event CredentialVerified(bytes32 indexed credentialHash, address indexed verifier, bool isValid);
    event BatchCredentialsIssued(address indexed issuer, uint256 count);

    // ==================================================================================
    // CONSTRUCTOR
    // ==================================================================================

    constructor() {
        // Initialize EIP-712 domain separator
        DOMAIN_SEPARATOR = keccak256(abi.encode(
            keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
            keccak256(bytes("SSI Registry")),
            keccak256(bytes("3")),
            block.chainid,
            address(this)
        ));
    }

    // ==================================================================================
    // MODIFIERS
    // ==================================================================================

    modifier onlyDIDOwner() {
        require(dids[msg.sender].exists, "Caller must have a registered DID");
        _;
    }

    modifier onlyIssuer() {
        require(dids[msg.sender].exists, "Caller must have a registered DID");
        require(dids[msg.sender].role == Role.ISSUER, "Caller must be an Issuer");
        _;
    }

    // ==================================================================================
    // DID MANAGEMENT
    // ==================================================================================

    function registerDID(string memory _publicKey, string memory _didDocument, Role _role) public {
        require(!dids[msg.sender].exists, "DID already registered for this address");
        require(_role != Role.NONE, "Must specify a valid role");
        
        dids[msg.sender] = DID({
            owner: msg.sender,
            publicKey: _publicKey,
            didDocument: _didDocument,
            role: _role,
            registeredAt: block.timestamp,
            exists: true
        });
        
        emit DIDRegistered(msg.sender, _role, _publicKey);
    }

    function updateDIDRole(Role _newRole) public onlyDIDOwner {
        require(_newRole != Role.NONE, "Must specify a valid role");
        Role oldRole = dids[msg.sender].role;
        dids[msg.sender].role = _newRole;
        emit DIDRoleUpdated(msg.sender, oldRole, _newRole);
    }

    function getDID(address _owner) public view returns (
        address owner,
        string memory publicKey,
        string memory didDocument,
        Role role,
        uint256 registeredAt,
        bool exists
    ) {
        DID storage did = dids[_owner];
        return (
            did.owner,
            did.publicKey,
            did.didDocument,
            did.role,
            did.registeredAt,
            did.exists
        );
    }

    // ==================================================================================
    // SCHEMA MANAGEMENT
    // ==================================================================================

    function registerSchema(bytes32 _schemaHash, string memory _name, string memory _description) 
        public onlyIssuer 
    {
        require(!schemas[_schemaHash].exists, "Schema with this hash already exists");
        
        schemas[_schemaHash] = Schema({
            name: _name,
            description: _description,
            issuer: msg.sender,
            createdAt: block.timestamp,
            exists: true
        });
        
        emit SchemaRegistered(_schemaHash, msg.sender, _name);
    }

    function getSchema(bytes32 _schemaHash) public view returns (
        string memory name,
        string memory description,
        address issuer,
        uint256 createdAt,
        bool exists
    ) {
        Schema storage schema = schemas[_schemaHash];
        return (
            schema.name,
            schema.description,
            schema.issuer,
            schema.createdAt,
            schema.exists
        );
    }

    // ==================================================================================
    // SIGNATURE VERIFICATION (EIP-712)
    // ==================================================================================

    /**
     * @notice Verify EIP-712 signature for credential
     * @param _holder Credential holder address
     * @param _credentialHash Hash of the credential
     * @param _schemaHash Schema hash
     * @param _issuedAt Issuance timestamp
     * @param _expiresAt Expiration timestamp
     * @param _signature Issuer's signature
     * @return bool True if signature is valid
     */
    function verifyCredentialSignature(
        address _holder,
        bytes32 _credentialHash,
        bytes32 _schemaHash,
        uint256 _issuedAt,
        uint256 _expiresAt,
        bytes memory _signature
    ) public view returns (bool) {
        bytes32 structHash = keccak256(abi.encode(
            CREDENTIAL_TYPEHASH,
            _holder,
            _credentialHash,
            _schemaHash,
            _issuedAt,
            _expiresAt
        ));

        bytes32 digest = keccak256(abi.encodePacked(
            "\x19\x01",
            DOMAIN_SEPARATOR,
            structHash
        ));

        address signer = recoverSigner(digest, _signature);
        return dids[signer].exists && dids[signer].role == Role.ISSUER;
    }

    /**
     * @notice Recover signer address from signature
     */
    function recoverSigner(bytes32 _digest, bytes memory _signature) internal pure returns (address) {
        require(_signature.length == 65, "Invalid signature length");

        bytes32 r;
        bytes32 s;
        uint8 v;

        assembly {
            r := mload(add(_signature, 32))
            s := mload(add(_signature, 64))
            v := byte(0, mload(add(_signature, 96)))
        }

        if (v < 27) {
            v += 27;
        }

        require(v == 27 || v == 28, "Invalid signature v value");

        return ecrecover(_digest, v, r, s);
    }

    // ==================================================================================
    // CREDENTIAL ISSUANCE (WITH SIGNATURES & IPFS)
    // ==================================================================================

    /**
     * @notice Issue credential with IPFS CID (signature optional)
     * @param _holder Holder address
     * @param _schemaHash Schema hash
     * @param _credentialHash Credential hash
     * @param _expiresAt Expiration timestamp
     * @param _ipfsCID IPFS Content Identifier for off-chain data
     * @param _signature EIP-712 signature from issuer (can be empty)
     */
    function issueCredentialWithIPFS(
        address _holder,
        bytes32 _schemaHash,
        bytes32 _credentialHash,
        uint256 _expiresAt,
        string memory _ipfsCID,
        bytes memory _signature
    ) public onlyIssuer {
        require(dids[_holder].exists, "Holder must have a registered DID");
        require(schemas[_schemaHash].exists, "Schema does not exist");
        require(schemas[_schemaHash].issuer == msg.sender, "Only the schema creator can issue credentials of this type");
        require(!credentials[_credentialHash].exists, "Credential hash already registered");
        require(_expiresAt == 0 || _expiresAt > block.timestamp, "Expiration must be in the future");

        // Verify signature only if provided (signature is optional)
        if (_signature.length > 0) {
            require(
                verifyCredentialSignature(_holder, _credentialHash, _schemaHash, block.timestamp, _expiresAt, _signature),
                "Invalid issuer signature"
            );
        }

        credentials[_credentialHash] = Credential({
            schemaHash: _schemaHash,
            issuer: msg.sender,
            holder: _holder,
            issuedAt: block.timestamp,
            expiresAt: _expiresAt,
            isRevoked: false,
            revokedAt: 0,
            exists: true,
            ipfsCID: _ipfsCID,
            issuerSignature: _signature
        });

        // Track credentials
        holderCredentials[_holder].push(_credentialHash);
        issuerCredentials[msg.sender].push(_credentialHash);
        schemaCredentials[_schemaHash].push(_credentialHash);

        // Map IPFS CID to credential
        if (bytes(_ipfsCID).length > 0) {
            ipfsCIDToCredential[_ipfsCID] = _credentialHash;
        }

        // Update stats
        issuerStats[msg.sender].totalIssued++;
        issuerStats[msg.sender].activeCredentials++;

        emit CredentialIssued(_credentialHash, msg.sender, _holder, _ipfsCID);
    }

    /**
     * @notice Issue credential (backward compatible - no IPFS/signature)
     */
    function issueCredential(
        address _holder,
        bytes32 _schemaHash,
        bytes32 _credentialHash,
        uint256 _expiresAt
    ) public onlyIssuer {
        require(dids[_holder].exists, "Holder must have a registered DID");
        require(schemas[_schemaHash].exists, "Schema does not exist");
        require(schemas[_schemaHash].issuer == msg.sender, "Only the schema creator can issue credentials of this type");
        require(!credentials[_credentialHash].exists, "Credential hash already registered");
        require(_expiresAt == 0 || _expiresAt > block.timestamp, "Expiration must be in the future");

        credentials[_credentialHash] = Credential({
            schemaHash: _schemaHash,
            issuer: msg.sender,
            holder: _holder,
            issuedAt: block.timestamp,
            expiresAt: _expiresAt,
            isRevoked: false,
            revokedAt: 0,
            exists: true,
            ipfsCID: "",
            issuerSignature: ""
        });

        holderCredentials[_holder].push(_credentialHash);
        issuerCredentials[msg.sender].push(_credentialHash);
        schemaCredentials[_schemaHash].push(_credentialHash);

        issuerStats[msg.sender].totalIssued++;
        issuerStats[msg.sender].activeCredentials++;

        emit CredentialIssued(_credentialHash, msg.sender, _holder, "");
    }

    function revokeCredential(bytes32 _credentialHash) public onlyIssuer {
        require(credentials[_credentialHash].exists, "Credential does not exist");
        require(credentials[_credentialHash].issuer == msg.sender, "Only the original issuer can revoke this credential");
        require(!credentials[_credentialHash].isRevoked, "Credential already revoked");

        credentials[_credentialHash].isRevoked = true;
        credentials[_credentialHash].revokedAt = block.timestamp;

        issuerStats[msg.sender].totalRevoked++;
        issuerStats[msg.sender].activeCredentials--;

        emit CredentialRevoked(_credentialHash, msg.sender, block.timestamp);
    }

    // ==================================================================================
    // VERIFICATION
    // ==================================================================================

    function verifyCredential(bytes32 _credentialHash) public view returns (
        bool isValid,
        address issuer,
        address holder,
        uint256 issuedAt,
        uint256 expiresAt,
        bool isRevoked
    ) {
        Credential storage cred = credentials[_credentialHash];
        
        bool valid = false;
        if (cred.exists && !cred.isRevoked) {
            if (cred.expiresAt == 0 || cred.expiresAt > block.timestamp) {
                valid = true;
            }
        }

        return (
            valid,
            cred.issuer,
            cred.holder,
            cred.issuedAt,
            cred.expiresAt,
            cred.isRevoked
        );
    }

    function getCredential(bytes32 _credentialHash) public view returns (
        bytes32 schemaHash,
        address issuer,
        address holder,
        uint256 issuedAt,
        uint256 expiresAt,
        bool isRevoked,
        uint256 revokedAt,
        bool exists,
        string memory ipfsCID
    ) {
        Credential storage cred = credentials[_credentialHash];
        return (
            cred.schemaHash,
            cred.issuer,
            cred.holder,
            cred.issuedAt,
            cred.expiresAt,
            cred.isRevoked,
            cred.revokedAt,
            cred.exists,
            cred.ipfsCID
        );
    }

    /**
     * @notice Get credential by IPFS CID
     */
    function getCredentialByIPFS(string memory _ipfsCID) public view returns (bytes32) {
        return ipfsCIDToCredential[_ipfsCID];
    }

    // ==================================================================================
    // QUERIES
    // ==================================================================================

    function getHolderCredentials(address _holder) public view returns (bytes32[] memory) {
        return holderCredentials[_holder];
    }

    function getIssuerCredentials(address _issuer) public view returns (bytes32[] memory) {
        return issuerCredentials[_issuer];
    }

    function getSchemaCredentials(bytes32 _schemaHash) public view returns (bytes32[] memory) {
        return schemaCredentials[_schemaHash];
    }

    function getHolderCredentialCount(address _holder) public view returns (uint256) {
        return holderCredentials[_holder].length;
    }

    function getIssuerStats(address _issuer) public view returns (
        uint256 totalIssued,
        uint256 totalRevoked,
        uint256 activeCredentials
    ) {
        IssuerStats storage stats = issuerStats[_issuer];
        return (stats.totalIssued, stats.totalRevoked, stats.activeCredentials);
    }

    function getActiveRate(address _issuer) public view returns (uint256 percentage) {
        IssuerStats storage stats = issuerStats[_issuer];
        if (stats.totalIssued == 0) return 0;
        return (stats.activeCredentials * 100) / stats.totalIssued;
    }
}

