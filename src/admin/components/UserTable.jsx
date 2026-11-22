import PropTypes from 'prop-types';

const STATUS_BADGE_MAP = {
  Ativo: 'badge bg-success',
  Pendente: 'badge bg-warning text-dark',
  Inativo: 'badge bg-danger',
};

function UserTable({ users, onEdit, onDelete }) {
  return (
    <div className="table-container table-responsive">
      <table className="user-table table table-striped table-hover mb-0">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>E-mail</th>
            <th className="text-center">Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan={5} className="text-center text-muted py-4">
                Nenhum usuário encontrado.
              </td>
            </tr>
          ) : (
            users.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.nome}</td>
                <td>{user.email}</td>
                <td className="text-center">
                  <span className={STATUS_BADGE_MAP[user.status] || 'badge bg-secondary'}>
                    {user.status}
                  </span>
                </td>
                <td>
                  <div className="actions">
                    <button
                      type="button"
                      className="btn btn-sm btn-edit"
                      onClick={() => onEdit(user)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-delete"
                      onClick={() => onDelete(user.id)}
                    >
                      Excluir
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

UserTable.propTypes = {
  users: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      nome: PropTypes.string.isRequired,
      email: PropTypes.string.isRequired,
      status: PropTypes.oneOf(['Ativo', 'Pendente', 'Inativo']).isRequired,
    })
  ).isRequired,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
};

UserTable.defaultProps = {
  onEdit: () => {},
  onDelete: () => {},
};

export default UserTable;
