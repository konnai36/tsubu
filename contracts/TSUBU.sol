// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @notice Fixed-supply experimental community token. No privileged minting or transfer restrictions.
contract TSUBU is ERC20 {
    uint256 public constant INITIAL_SUPPLY = 100_000_000 ether;

    constructor(address treasury) ERC20("TSUBU", "TSUBU") {
        _mint(treasury, INITIAL_SUPPLY);
    }
}
