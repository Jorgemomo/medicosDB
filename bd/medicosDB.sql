create database medicosDB;
use medicosDB;
create table medicos(
id_medico int(10) not null primary key auto_increment,
full_name varchar(100) not null,
medical_room varchar(50) not null,
speciality varchar(100) not null
);

select * from medicos;
update medicos set full_name = 'Estabn Alejandro Murcia N', medical_room = 'Quirófano 2', speciality = 'Cardiología'
where id_medico = 4;