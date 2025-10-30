#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String, Vec, symbol_short};

/// Estructura que representa un fondo grupal
#[contracttype]
#[derive(Clone)]
pub struct Fund {
    pub id: u64,
    pub name: String,
    pub members: Vec<Address>,
    pub rules: String,
    pub total_balance: u128,
    pub is_closed: bool,
}

/// Estructura que representa una contribución al fondo
#[contracttype]
#[derive(Clone)]
pub struct Contribution {
    pub fund_id: u64,
    pub member: Address,
    pub amount: u128,
}

/// Estructura que representa una solicitud de gasto
#[contracttype]
#[derive(Clone)]
pub struct ExpenseRequest {
    pub id: u64,
    pub fund_id: u64,
    pub requester: Address,
    pub amount: u128,
    pub description: String,
    pub approved: bool,
}

/// Clave de almacenamiento para el contador de fondos
const FUND_COUNTER: symbol_short!("FCOUNTER");

/// Clave de almacenamiento para el contador de solicitudes de gasto
const EXPENSE_COUNTER: symbol_short!("ECOUNTER");

#[contract]
pub struct FondoContract;

#[contractimpl]
impl FondoContract {
    /// Crea un nuevo fondo grupal
    ///
    /// # Parámetros
    /// * `env` - Entorno de ejecución de Soroban
    /// * `name` - Nombre del fondo
    /// * `members` - Vector de direcciones de los miembros
    /// * `rules` - Reglas del fondo en formato de texto
    ///
    /// # Retorna
    /// * `u64` - ID del fondo creado
    pub fn create_fund(
        env: Env,
        name: String,
        members: Vec<Address>,
        rules: String,
    ) -> u64 {
        // Obtener el contador actual de fondos
        let mut fund_counter: u64 = env
            .storage()
            .instance()
            .get(&FUND_COUNTER)
            .unwrap_or(0);

        fund_counter += 1;

        // Crear la estructura del fondo
        let fund = Fund {
            id: fund_counter,
            name: name.clone(),
            members: members.clone(),
            rules: rules.clone(),
            total_balance: 0,
            is_closed: false,
        };

        // Guardar el fondo en el almacenamiento
        env.storage()
            .instance()
            .set(&symbol_short!("FUND"), &fund);

        // Actualizar el contador
        env.storage()
            .instance()
            .set(&FUND_COUNTER, &fund_counter);

        fund_counter
    }

    /// Realiza una contribución a un fondo existente
    ///
    /// # Parámetros
    /// * `env` - Entorno de ejecución de Soroban
    /// * `fund_id` - ID del fondo al que se contribuye
    /// * `member` - Dirección del miembro que contribuye
    /// * `amount` - Cantidad a contribuir
    ///
    /// # Retorna
    /// * `bool` - true si la contribución fue exitosa
    pub fn contribute(
        env: Env,
        fund_id: u64,
        member: Address,
        amount: u128,
    ) -> bool {
        // Autenticar al miembro
        member.require_auth();

        // Obtener el fondo del almacenamiento
        let mut fund: Fund = env
            .storage()
            .instance()
            .get(&symbol_short!("FUND"))
            .unwrap();

        // Verificar que el fondo no esté cerrado
        if fund.is_closed {
            panic!("Fund is closed");
        }

        // Verificar que el miembro pertenece al fondo
        let is_member = fund.members.iter().any(|m| m == member);
        if !is_member {
            panic!("Address is not a member of the fund");
        }

        // Actualizar el balance total del fondo
        fund.total_balance += amount;

        // Guardar la contribución
        let contribution = Contribution {
            fund_id,
            member: member.clone(),
            amount,
        };

        env.storage()
            .instance()
            .set(&symbol_short!("CONTRIB"), &contribution);

        // Actualizar el fondo en el almacenamiento
        env.storage()
            .instance()
            .set(&symbol_short!("FUND"), &fund);

        true
    }

    /// Solicita un gasto desde el fondo
    ///
    /// # Parámetros
    /// * `env` - Entorno de ejecución de Soroban
    /// * `fund_id` - ID del fondo
    /// * `requester` - Dirección del solicitante
    /// * `amount` - Cantidad solicitada
    /// * `description` - Descripción del gasto
    ///
    /// # Retorna
    /// * `u64` - ID de la solicitud de gasto
    pub fn request_expense(
        env: Env,
        fund_id: u64,
        requester: Address,
        amount: u128,
        description: String,
    ) -> u64 {
        requester.require_auth();

        // Obtener el contador de solicitudes
        let mut expense_counter: u64 = env
            .storage()
            .instance()
            .get(&EXPENSE_COUNTER)
            .unwrap_or(0);

        expense_counter += 1;

        // Crear la solicitud de gasto
        let expense_request = ExpenseRequest {
            id: expense_counter,
            fund_id,
            requester,
            amount,
            description,
            approved: false,
        };

        // Guardar la solicitud
        env.storage()
            .instance()
            .set(&symbol_short!("EXPENSE"), &expense_request);

        // Actualizar el contador
        env.storage()
            .instance()
            .set(&EXPENSE_COUNTER, &expense_counter);

        expense_counter
    }

    /// Aprueba una solicitud de gasto
    ///
    /// # Parámetros
    /// * `env` - Entorno de ejecución de Soroban
    /// * `expense_id` - ID de la solicitud de gasto
    /// * `approver` - Dirección del aprobador
    ///
    /// # Retorna
    /// * `bool` - true si la aprobación fue exitosa
    pub fn approve_expense(
        env: Env,
        expense_id: u64,
        approver: Address,
    ) -> bool {
        approver.require_auth();

        // Obtener la solicitud de gasto
        let mut expense: ExpenseRequest = env
            .storage()
            .instance()
            .get(&symbol_short!("EXPENSE"))
            .unwrap();

        // Obtener el fondo
        let mut fund: Fund = env
            .storage()
            .instance()
            .get(&symbol_short!("FUND"))
            .unwrap();

        // Verificar que el aprobador es miembro del fondo
        let is_member = fund.members.iter().any(|m| m == approver);
        if !is_member {
            panic!("Approver is not a member of the fund");
        }

        // Verificar que hay fondos suficientes
        if fund.total_balance < expense.amount {
            panic!("Insufficient funds");
        }

        // Aprobar y actualizar balance
        expense.approved = true;
        fund.total_balance -= expense.amount;

        // Guardar cambios
        env.storage()
            .instance()
            .set(&symbol_short!("EXPENSE"), &expense);

        env.storage()
            .instance()
            .set(&symbol_short!("FUND"), &fund);

        true
    }

    /// Cierra un fondo
    ///
    /// # Parámetros
    /// * `env` - Entorno de ejecución de Soroban
    /// * `fund_id` - ID del fondo a cerrar
    /// * `closer` - Dirección del que cierra el fondo
    ///
    /// # Retorna
    /// * `bool` - true si el cierre fue exitoso
    pub fn close_fund(
        env: Env,
        fund_id: u64,
        closer: Address,
    ) -> bool {
        closer.require_auth();

        // Obtener el fondo
        let mut fund: Fund = env
            .storage()
            .instance()
            .get(&symbol_short!("FUND"))
            .unwrap();

        // Verificar que el closer es miembro
        let is_member = fund.members.iter().any(|m| m == closer);
        if !is_member {
            panic!("Closer is not a member of the fund");
        }

        // Cerrar el fondo
        fund.is_closed = true;

        // Guardar cambios
        env.storage()
            .instance()
            .set(&symbol_short!("FUND"), &fund);

        true
    }

    /// Obtiene información de un fondo
    ///
    /// # Parámetros
    /// * `env` - Entorno de ejecución de Soroban
    /// * `fund_id` - ID del fondo
    ///
    /// # Retorna
    /// * `Fund` - Estructura con la información del fondo
    pub fn get_fund(env: Env, fund_id: u64) -> Fund {
        env.storage()
            .instance()
            .get(&symbol_short!("FUND"))
            .unwrap()
    }
}

#[cfg(test)]
mod test {
    use super::*;
    use soroban_sdk::testutils::Address as _;

    #[test]
    fn test_create_fund() {
        let env = Env::default();
        let contract_id = env.register_contract(None, FondoContract);
        let client = FondoContractClient::new(&env, &contract_id);

        let member1 = Address::generate(&env);
        let member2 = Address::generate(&env);
        let mut members = Vec::new(&env);
        members.push_back(member1.clone());
        members.push_back(member2.clone());

        let fund_id = client.create_fund(
            &String::from_str(&env, "Test Fund"),
            &members,
            &String::from_str(&env, "Test rules"),
        );

        assert_eq!(fund_id, 1);
    }
}
