// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title SSIRegistry
 * @author Enhanced SSI System
 * @notice A comprehensive Self-Sovereign Identity system with proper Issuer, Holder, and Verifier roles.
 * Manages Decentralized Identifiers (DIDs), Credential Schemas, and Verifiable Credentials lifecycle.
 */
contract SSIRegistry {

    // ==================================================================================
    // STATE VARIABLES & STRUCTS
    // ==================================================================================

    enum Role { NONE, ISSUER, HOLDER, VERIFIER }

    struct DID {
        address owner;       // The wallet address controlling the DID
        string publicKey;    // Public key or metadata associated with the DID
        string didDocument;  // DID Document (JSON metadata)
        Role role;           // Primary role of this DID
        uint256 registeredAt; // Timestamp of registration
        bool exists;         // To check if a DID is registered
    }

    struct Schema {
        string name;         // A human-readable name for the schema (e.g., "University Degree")
        string description;  // Description of the credential type
        address issuer;      // The DID address of the schema creator
        uint256 createdAt;   // Timestamp of creation
        bool exists;         // To check if a schema is registered
    }

    struct Credential {
        bytes32 schemaHash;  // Hash of the schema this credential adheres to
        address issuer;      // The DID address of the issuer
        address holder;      // The DID address of the credential holder
        uint256 issuedAt;    // Timestamp of issuance
        uint256 expiresAt;   // Expiration timestamp (0 for no expiry)
        bool isRevoked;      // Revocation status
        uint256 revokedAt;   // Timestamp of revocation
        bool exists;         // To check if a credential hash is registered
    }

    // Mappings for on-chain storage
    mapping(address => DID) public dids;
    mapping(bytes32 => Schema) public schemas;
    mapping(bytes32 => Credential) public credentials;
    
    // Track credentials by holder and issuer for easy retrieval
    mapping(address => bytes32[]) public holderCredentials;
    mapping(address => bytes32[]) public issuerCredentials;
    mapping(bytes32 => bytes32[]) public schemaCredentials;

    // ==================================================================================
    // EVENTS
    // ==================================================================================

    event DIDRegistered(address indexed owner, Role role, string publicKey);
    event DIDRoleUpdated(address indexed owner, Role oldRole, Role newRole);
    event SchemaRegistered(bytes32 indexed schemaHash, address indexed issuer, string name);
    event CredentialIssued(bytes32 indexed credentialHash, address indexed issuer, address indexed holder);
    event CredentialRevoked(bytes32 indexed credentialHash, address indexed issuer, uint256 revokedAt);
    event CredentialVerified(bytes32 indexed credentialHash, address indexed verifier, bool isValid);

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

    modifier onlyHolder() {
        require(dids[msg.sender].exists, "Caller must have a registered DID");
        require(dids[msg.sender].role == Role.HOLDER, "Caller must be a Holder");
        _;
    }

    // ==================================================================================
    // FUNCTIONS - DID Management
    // ==================================================================================

    /**
     * @notice Registers a new Decentralized Identifier (DID) for the caller.
     * @param _publicKey Public key or metadata related to the DID.
     * @param _didDocument DID Document (JSON metadata)
     * @param _role Primary role for this DID (ISSUER, HOLDER, or VERIFIER)
     */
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

    /**
     * @notice Updates the role of an existing DID
     * @param _newRole New role for the DID
     */
    function updateDIDRole(Role _newRole) public onlyDIDOwner {
        require(_newRole != Role.NONE, "Must specify a valid role");
        Role oldRole = dids[msg.sender].role;
        dids[msg.sender].role = _newRole;
        emit DIDRoleUpdated(msg.sender, oldRole, _newRole);
    }

    /**
     * @notice Get DID information
     * @param _owner Address of the DID owner
     */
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
    // FUNCTIONS - Schema Management (Issuer Only)
    // ==================================================================================

    /**
     * @notice Registers a new credential schema. Only Issuers can register schemas.
     * @param _schemaHash The keccak256 hash of the schema's structure/name.
     * @param _name A human-readable name for the schema.
     * @param _description Description of the credential type
     */
    function registerSchema(bytes32 _schemaHash, string memory _name, string memory _description) public onlyIssuer {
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

    /**
     * @notice Get schema information
     * @param _schemaHash Hash of the schema
     */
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
    // FUNCTIONS - Credential Management (Issuer)
    // ==================================================================================

    /**
     * @notice Issues a new credential by anchoring its hash on-chain.
     * The full credential data remains off-chain with the holder.
     * @param _holder The address of the credential recipient.
     * @param _schemaHash The hash of the schema being used.
     * @param _credentialHash The keccak256 hash of the full credential JSON.
     * @param _expiresAt Expiration timestamp (0 for no expiry)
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
            exists: true
        });

        // Track credentials
        holderCredentials[_holder].push(_credentialHash);
        issuerCredentials[msg.sender].push(_credentialHash);
        schemaCredentials[_schemaHash].push(_credentialHash);

        emit CredentialIssued(_credentialHash, msg.sender, _holder);
    }

    /**
     * @notice Revokes an existing credential. Only the original issuer can revoke it.
     * @param _credentialHash The hash of the credential to revoke.
     */
    function revokeCredential(bytes32 _credentialHash) public onlyIssuer {
        require(credentials[_credentialHash].exists, "Credential does not exist");
        require(credentials[_credentialHash].issuer == msg.sender, "Only the original issuer can revoke this credential");
        require(!credentials[_credentialHash].isRevoked, "Credential already revoked");

        credentials[_credentialHash].isRevoked = true;
        credentials[_credentialHash].revokedAt = block.timestamp;
        emit CredentialRevoked(_credentialHash, msg.sender, block.timestamp);
    }

    // ==================================================================================
    // FUNCTIONS - Credential Verification (Public/Verifier)
    // ==================================================================================

    /**
     * @notice A public view function for verifiers to check the status of a credential.
     * @param _credentialHash The hash of the credential to verify.
     * @return isValid Boolean indicating if the credential is valid
     * @return issuer The address of the issuer
     * @return holder The address of the holder
     * @return issuedAt Timestamp of issuance
     * @return expiresAt Expiration timestamp
     * @return isRevoked Whether the credential is revoked
     */
    function verifyCredential(bytes32 _credentialHash) public returns (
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
            // Check expiration
            if (cred.expiresAt == 0 || cred.expiresAt > block.timestamp) {
                valid = true;
            }
        }

        emit CredentialVerified(_credentialHash, msg.sender, valid);

        return (
            valid,
            cred.issuer,
            cred.holder,
            cred.issuedAt,
            cred.expiresAt,
            cred.isRevoked
        );
    }

    /**
     * @notice Get full credential information
     * @param _credentialHash Hash of the credential
     */
    function getCredential(bytes32 _credentialHash) public view returns (
        bytes32 schemaHash,
        address issuer,
        address holder,
        uint256 issuedAt,
        uint256 expiresAt,
        bool isRevoked,
        uint256 revokedAt,
        bool exists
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
            cred.exists
        );
    }

    // ==================================================================================
    // FUNCTIONS - Credential Retrieval (Holder)
    // ==================================================================================

    /**
     * @notice Get all credentials for a holder
     * @param _holder Address of the holder
     */
    function getHolderCredentials(address _holder) public view returns (bytes32[] memory) {
        return holderCredentials[_holder];
    }

    /**
     * @notice Get all credentials issued by an issuer
     * @param _issuer Address of the issuer
     */
    function getIssuerCredentials(address _issuer) public view returns (bytes32[] memory) {
        return issuerCredentials[_issuer];
    }

    /**
     * @notice Get all credentials for a schema
     * @param _schemaHash Hash of the schema
     */
    function getSchemaCredentials(bytes32 _schemaHash) public view returns (bytes32[] memory) {
        return schemaCredentials[_schemaHash];
    }

    /**
     * @notice Get credential count for a holder
     * @param _holder Address of the holder
     */
    function getHolderCredentialCount(address _holder) public view returns (uint256) {
        return holderCredentials[_holder].length;
    }
}